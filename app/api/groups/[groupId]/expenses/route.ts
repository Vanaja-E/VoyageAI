import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({ name: z.string().trim().min(1).max(120), amount: z.number().positive().max(100000000), category: z.string().trim().min(1).max(60).default("Other"), paidById: z.string().min(1) });
type Context = { params: Promise<{ groupId: string }> };

export async function POST(request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { groupId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter valid expense details and choose who paid." }, { status: 400 });
  const group = await prisma.travelGroup.findFirst({ where: { id: groupId, ownerId: user.id }, select: { id: true } });
  if (!group) return NextResponse.json({ error: "Group not found." }, { status: 404 });
  const payer = await prisma.groupMember.findFirst({ where: { id: parsed.data.paidById, groupId }, select: { id: true } });
  if (!payer) return NextResponse.json({ error: "The selected payer is not a member of this group." }, { status: 400 });
  const expense = await prisma.groupExpense.create({ data: { groupId, ...parsed.data }, include: { paidBy: true } });
  return NextResponse.json({ expense }, { status: 201 });
}
