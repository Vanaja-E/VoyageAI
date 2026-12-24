import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

const schema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  startingLocation: z.string().trim().max(120).optional().nullable(),
  destination: z.string().trim().min(1).max(120),
  budget: z.number().positive().max(100000000),
  travellers: z.number().int().min(1).max(100).default(1),
  days: z.number().int().min(1).max(365).default(1),
  transport: z.string().max(60).optional().nullable(),
  interest: z.string().max(120).optional().nullable(),
  itinerary: z.string().max(50000).optional().nullable(),
});

export async function GET() {
  const { user, response } = await requireUser();
  if (!user) return response;
  const trips = await prisma.trip.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ trips });
}

export async function POST(request: Request) {
  const { user, response } = await requireUser();
  if (!user) return response;
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please provide valid trip details." }, { status: 400 });
    const data = parsed.data;
    const trip = await prisma.trip.create({
      data: {
        userId: user.id,
        title: data.title || `${data.destination} trip`,
        startingLocation: data.startingLocation || null,
        destination: data.destination,
        budget: data.budget,
        travellers: data.travellers,
        days: data.days,
        transport: data.transport || null,
        interest: data.interest || null,
        itinerary: data.itinerary || null,
      },
    });
    return NextResponse.json({ trip }, { status: 201 });
  } catch (error) {
    console.error("Create trip error:", error);
    return NextResponse.json({ error: "Unable to save this trip." }, { status: 500 });
  }
}
