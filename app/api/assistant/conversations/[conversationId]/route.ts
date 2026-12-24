import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

type Context = { params: Promise<{ conversationId: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { conversationId } = await params;
  const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId: user.id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
  if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  return NextResponse.json({ conversation });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { conversationId } = await params;
  const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId: user.id }, select: { id: true } });
  if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  await prisma.conversation.delete({ where: { id: conversationId } });
  return NextResponse.json({ success: true });
}
