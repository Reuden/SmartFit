import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().optional(),
  date: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  exerciseIds: z.array(z.string()).min(1),
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const workouts = await prisma.workout.findMany({
    where: {
      userId: session.user.id,
      ...(from && to && {
        date: {
          gte: new Date(from),
          lte: new Date(to),
        },
      }),
    },
    include: {
      exercises: {
        include: {
          exercise: true,
          sets: true,
        },
      },
    },
    orderBy: { date: "desc" },
    take: 50,
  });
  return NextResponse.json(workouts);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const { name, date, exerciseIds } = createSchema.parse(body);
    const d = new Date(date);
    const workout = await prisma.workout.create({
      data: {
        userId: session.user.id,
        name: name ?? null,
        date: d,
        startedAt: d,
        exercises: {
          create: exerciseIds.map((exerciseId, order) => ({ exerciseId, order })),
        },
      },
      include: {
        exercises: { include: { exercise: true, sets: true } },
      },
    });
    return NextResponse.json(workout);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Помилка" }, { status: 500 });
  }
}
