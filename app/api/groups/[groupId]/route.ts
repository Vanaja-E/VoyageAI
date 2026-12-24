import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

type Context = { params: Promise<{ groupId: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { groupId } = await params;
  const group = await prisma.travelGroup.findFirst({
    where: { id: groupId, ownerId: user.id },
    include: { members: true, expenses: { include: { paidBy: true }, orderBy: { spentAt: "desc" } }, trip: true },
  });
  if (!group) return NextResponse.json({ error: "Group not found." }, { status: 404 });
  return NextResponse.json({ group });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { groupId } = await params;
  const group = await prisma.travelGroup.findFirst({ where: { id: groupId, ownerId: user.id }, select: { id: true } });
  if (!group) return NextResponse.json({ error: "Group not found." }, { status: 404 });
  await prisma.travelGroup.delete({ where: { id: groupId } });
  return NextResponse.json({ success: true });
}
