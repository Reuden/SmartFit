import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const workout = await prisma.workout.findFirst({
    where: { id, userId: session.user.id },
    include: {
      exercises: {
        include: { exercise: true, sets: true },
        orderBy: { order: "asc" },
      },
    },
  });
  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(workout);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const workout = await prisma.workout.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json();
  const data: { completedAt?: Date | null; startedAt?: Date } = {};
  if (body.completedAt !== undefined) {
    data.completedAt = body.completedAt ? new Date() : null;
  }
  if (body.startedAt !== undefined && body.startedAt) {
    data.startedAt = new Date(body.startedAt);
  }
  if (Object.keys(data).length > 0) {
    await prisma.workout.update({
      where: { id },
      data,
    });
  }
  const updated = await prisma.workout.findUnique({
    where: { id },
    include: {
      exercises: { include: { exercise: true, sets: true }, orderBy: { order: "asc" } },
    },
  });
  return NextResponse.json(updated);
}
