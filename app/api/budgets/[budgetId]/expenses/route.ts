import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({ name: z.string().trim().min(1).max(120), category: z.string().trim().min(1).max(60), amount: z.number().positive().max(100000000) });
type Context = { params: Promise<{ budgetId: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { budgetId } = await params;
  const budget = await prisma.budget.findFirst({ where: { id: budgetId, userId: user.id }, select: { id: true } });
  if (!budget) return NextResponse.json({ error: "Budget not found." }, { status: 404 });
  const expenses = await prisma.expense.findMany({ where: { budgetId }, orderBy: { spentAt: "desc" } });
  return NextResponse.json({ expenses });
}

export async function POST(request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { budgetId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid expense name, category and amount." }, { status: 400 });
  const budget = await prisma.budget.findFirst({ where: { id: budgetId, userId: user.id }, select: { id: true } });
  if (!budget) return NextResponse.json({ error: "Budget not found." }, { status: 404 });
  const expense = await prisma.expense.create({ data: { budgetId, ...parsed.data } });
  return NextResponse.json({ expense }, { status: 201 });
}
