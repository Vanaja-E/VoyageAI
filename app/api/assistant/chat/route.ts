import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({
  message: z.string().trim().min(1).max(4000),
  conversationId: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  const { user, response: authResponse } = await requireUser();
  if (!user) return authResponse;

  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a message of up to 4,000 characters." }, { status: 400 });
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: "OpenAI API key is not configured." }, { status: 500 });

    let conversationId = parsed.data.conversationId || null;
    if (conversationId) {
      const owned = await prisma.conversation.findFirst({ where: { id: conversationId, userId: user.id }, select: { id: true } });
      if (!owned) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    } else {
      const conversation = await prisma.conversation.create({ data: { userId: user.id, title: parsed.data.message.slice(0, 70) } });
      conversationId = conversation.id;
    }

    const previousMessages = await prisma.chatMessage.findMany({
      where: { conversationId }, orderBy: { createdAt: "desc" }, take: 12,
    });
    const history = previousMessages.reverse().map((item) => ({ role: item.role, content: item.content }));

    await prisma.chatMessage.create({ data: { conversationId, role: "user", content: parsed.data.message } });

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const aiResponse = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6-luna",
      instructions: "You are VoyageAI, a helpful travel planning assistant. Give practical, clear answers. Use INR when discussing budgets for India. Do not claim to have checked live prices, schedules, traffic, availability or safety alerts unless the user provides that information. Never claim to book travel. Encourage users to verify time-sensitive details with official providers.",
      input: [
        ...history.map((item) => ({ role: item.role as "user" | "assistant", content: item.content })),
        { role: "user" as const, content: parsed.data.message },
      ],
    });

    const reply = aiResponse.output_text?.trim();
    if (!reply) throw new Error("The AI returned an empty response.");
    await prisma.chatMessage.create({ data: { conversationId, role: "assistant", content: reply } });
    await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });

    return NextResponse.json({ conversationId, reply });
  } catch (error) {
    console.error("Assistant chat error:", error);
    return NextResponse.json({ error: "Unable to get a response from VoyageAI. Please try again." }, { status: 500 });
  }
}
