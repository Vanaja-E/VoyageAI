import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const updateSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  startingLocation: z.string().trim().max(120).nullable().optional(),
  destination: z.string().trim().min(1).max(120).optional(),
  budget: z.number().positive().max(100000000).optional(),
  travellers: z.number().int().min(1).max(100).optional(),
  days: z.number().int().min(1).max(365).optional(),
  transport: z.string().max(60).nullable().optional(),
  interest: z.string().max(120).nullable().optional(),
  itinerary: z.string().max(50000).nullable().optional(),
});

type Context = { params: Promise<{ tripId: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { tripId } = await params;
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id }, include: { budgetRecord: { include: { expenses: true } }, groups: true } });
  if (!trip) return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  return NextResponse.json({ trip });
}

export async function PATCH(request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { tripId } = await params;
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success || Object.keys(parsed.data || {}).length === 0) return NextResponse.json({ error: "Provide valid trip fields to update." }, { status: 400 });
  const existing = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  const trip = await prisma.trip.update({ where: { id: tripId }, data: parsed.data });
  return NextResponse.json({ trip });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { tripId } = await params;
  const existing = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  await prisma.trip.delete({ where: { id: tripId } });
  return NextResponse.json({ success: true });
}
