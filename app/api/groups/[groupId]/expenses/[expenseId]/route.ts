import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

type Context = { params: Promise<{ groupId: string; expenseId: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { groupId, expenseId } = await params;
  const expense = await prisma.groupExpense.findFirst({ where: { id: expenseId, groupId, group: { ownerId: user.id } }, select: { id: true } });
  if (!expense) return NextResponse.json({ error: "Group expense not found." }, { status: 404 });
  await prisma.groupExpense.delete({ where: { id: expenseId } });
  return NextResponse.json({ success: true });
}
