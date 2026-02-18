import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

// 1=Пн, 2=Вт, ..., 7=Нд (getDay(): 0=Нд, 1=Пн, ... → Пн=1)
function getDayOfWeek(d: Date): number {
  const day = d.getDay();
  return day === 0 ? 7 : day;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { date: dateStr } = schema.parse(body);
    const date = new Date(dateStr + "T12:00:00");
    const dayOfWeek = getDayOfWeek(date);

    const program = await prisma.program.findUnique({
      where: { userId: session.user.id },
      include: {
        days: {
          include: {
            exercises: { orderBy: { order: "asc" } },
          },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!program) {
      return NextResponse.json(
        { error: "Програму не налаштовано. Запустіть seed програми." },
        { status: 400 }
      );
    }

    const programDay = program.days.find((d) => d.dayOfWeek === dayOfWeek);
    if (!programDay) {
      return NextResponse.json(
        { error: "На цей день у програмі немає тренування" },
        { status: 400 }
      );
    }

    const dayStart = new Date(dateStr + "T00:00:00");
    const dayEnd = new Date(dateStr + "T23:59:59.999");
    const existing = await prisma.workout.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: dayStart, lte: dayEnd },
      },
    });
    if (existing) {
      return NextResponse.json(existing);
    }

    const workout = await prisma.workout.create({
      data: {
        userId: session.user.id,
        name: programDay.name,
        date,
        startedAt: date,
        exercises: {
          create: programDay.exercises.map((e, order) => ({
            exerciseId: e.exerciseId,
            order,
          })),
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
