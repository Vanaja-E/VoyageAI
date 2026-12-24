import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({ name: z.string().trim().min(1).max(120).optional(), category: z.string().trim().min(1).max(60).optional(), amount: z.number().positive().max(100000000).optional() });
type Context = { params: Promise<{ budgetId: string; expenseId: string }> };

async function findOwnedExpense(userId: string, budgetId: string, expenseId: string) {
  return prisma.expense.findFirst({ where: { id: expenseId, budgetId, budget: { userId } }, select: { id: true } });
}

export async function PATCH(request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { budgetId, expenseId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success || !Object.keys(parsed.data).length) return NextResponse.json({ error: "Provide a valid expense update." }, { status: 400 });
  if (!(await findOwnedExpense(user.id, budgetId, expenseId))) return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  const expense = await prisma.expense.update({ where: { id: expenseId }, data: parsed.data });
  return NextResponse.json({ expense });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { budgetId, expenseId } = await params;
  if (!(await findOwnedExpense(user.id, budgetId, expenseId))) return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  await prisma.expense.delete({ where: { id: expenseId } });
  return NextResponse.json({ success: true });
}
