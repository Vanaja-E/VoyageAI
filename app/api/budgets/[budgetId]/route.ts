import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({ name: z.string().trim().min(1).max(120).optional(), total: z.number().positive().max(100000000).optional() });
type Context = { params: Promise<{ budgetId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { budgetId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success || !Object.keys(parsed.data).length) return NextResponse.json({ error: "Provide a valid budget update." }, { status: 400 });
  const owned = await prisma.budget.findFirst({ where: { id: budgetId, userId: user.id }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Budget not found." }, { status: 404 });
  const budget = await prisma.budget.update({ where: { id: budgetId }, data: parsed.data });
  return NextResponse.json({ budget });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { budgetId } = await params;
  const owned = await prisma.budget.findFirst({ where: { id: budgetId, userId: user.id }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Budget not found." }, { status: 404 });
  await prisma.budget.delete({ where: { id: budgetId } });
  return NextResponse.json({ success: true });
}
