import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  tripId: z.string().optional().nullable(),
  members: z.array(z.string().trim().min(1).max(80)).max(50).default([]),
});

export async function GET() {
  const { user, response } = await requireUser();
  if (!user) return response;
  const groups = await prisma.travelGroup.findMany({
    where: { ownerId: user.id },
    include: { members: true, expenses: { include: { paidBy: true }, orderBy: { spentAt: "desc" } }, trip: { select: { id: true, title: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ groups });
}

export async function POST(request: Request) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Provide a group name and valid member names." }, { status: 400 });
  const { name, tripId, members } = parsed.data;
  if (tripId) {
    const trip = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id }, select: { id: true } });
    if (!trip) return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  }
  const uniqueNames = [...new Set([user.name, ...members].map((item) => item.trim()).filter(Boolean))];
  const group = await prisma.travelGroup.create({
    data: {
      ownerId: user.id,
      name,
      tripId: tripId || null,
      members: { create: uniqueNames.map((memberName, index) => ({ name: memberName, ...(index === 0 ? { userId: user.id } : {}) })) },
    },
    include: { members: true, expenses: true },
  });
  return NextResponse.json({ group }, { status: 201 });
}
