import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({
  name: z.string().trim().min(1).max(120).default("My travel budget"),
  total: z.number().positive().max(100000000),
  tripId: z.string().optional().nullable(),
});

export async function GET() {
  const { user, response } = await requireUser();
  if (!user) return response;
  const budgets = await prisma.budget.findMany({
    where: { userId: user.id },
    include: { expenses: { orderBy: { spentAt: "desc" } }, trip: { select: { id: true, title: true, destination: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ budgets });
}

export async function POST(request: Request) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid budget amount." }, { status: 400 });
  const { name, total, tripId } = parsed.data;
  if (tripId) {
    const trip = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id }, select: { id: true } });
    if (!trip) return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    const existing = await prisma.budget.findUnique({ where: { tripId } });
    if (existing) return NextResponse.json({ error: "This trip already has a budget." }, { status: 409 });
  }
  const budget = await prisma.budget.create({ data: { userId: user.id, name, total, tripId: tripId || null }, include: { expenses: true } });
  return NextResponse.json({ budget }, { status: 201 });
}
