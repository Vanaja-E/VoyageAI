import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({ name: z.string().trim().min(1).max(80) });
type Context = { params: Promise<{ groupId: string }> };

export async function POST(request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { groupId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid member name." }, { status: 400 });
  const group = await prisma.travelGroup.findFirst({ where: { id: groupId, ownerId: user.id }, select: { id: true } });
  if (!group) return NextResponse.json({ error: "Group not found." }, { status: 404 });
  const member = await prisma.groupMember.create({ data: { groupId, name: parsed.data.name } });
  return NextResponse.json({ member }, { status: 201 });
}
