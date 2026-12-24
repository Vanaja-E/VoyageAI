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
    include: { members: true, expenses: { include: { paidBy: true } } },
  });
  if (!group) return NextResponse.json({ error: "Group not found." }, { status: 404 });
  if (!group.members.length) return NextResponse.json({ total: 0, sharePerPerson: 0, balances: [], settlements: [] });

  const totalPaise = group.expenses.reduce((sum, expense) => sum + Math.round(expense.amount * 100), 0);
  const baseShare = Math.floor(totalPaise / group.members.length);
  const remainder = totalPaise % group.members.length;
  const paidByMember = new Map<string, number>(group.members.map((member): [string, number] => [member.id, 0]));
  for (const expense of group.expenses) paidByMember.set(expense.paidById, (paidByMember.get(expense.paidById) || 0) + Math.round(expense.amount * 100));

  const creditors: { id: string; name: string; amount: number }[] = [];
  const debtors: { id: string; name: string; amount: number }[] = [];
  const balances = group.members.map((member, index) => {
    const share = baseShare + (index < remainder ? 1 : 0);
    const paid = paidByMember.get(member.id) || 0;
    const net = paid - share;
    if (net > 0) creditors.push({ id: member.id, name: member.name, amount: net });
    if (net < 0) debtors.push({ id: member.id, name: member.name, amount: -net });
    return { memberId: member.id, name: member.name, paid: paid / 100, share: share / 100, balance: net / 100 };
  });

  const settlements: { from: string; fromMemberId: string; to: string; toMemberId: string; amount: number }[] = [];
  let i = 0; let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0) settlements.push({ from: debtors[i].name, fromMemberId: debtors[i].id, to: creditors[j].name, toMemberId: creditors[j].id, amount: amount / 100 });
    debtors[i].amount -= amount; creditors[j].amount -= amount;
    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

  return NextResponse.json({ total: totalPaise / 100, sharePerPerson: totalPaise / 100 / group.members.length, balances, settlements });
}
