import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/http";

type Context = { params: Promise<{ groupId: string; memberId: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireUser();
  if (!user) return response;
  const { groupId, memberId } = await params;
  const member = await prisma.groupMember.findFirst({ where: { id: memberId, groupId, group: { ownerId: user.id } }, select: { id: true, _count: { select: { payments: true } } } });
  if (!member) return NextResponse.json({ error: "Member not found." }, { status: 404 });
  if (member._count.payments > 0) return NextResponse.json({ error: "This member has paid expenses. Delete or reassign those expenses first." }, { status: 409 });
  await prisma.groupMember.delete({ where: { id: memberId } });
  return NextResponse.json({ success: true });
}
