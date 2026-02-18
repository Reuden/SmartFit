import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const postSchema = z.object({
  calories: z.number().int().min(0).max(10000),
  date: z.string().optional(), // YYYY-MM-DD
});

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const today = searchParams.get("today");

  if (today === "1") {
    const start = startOfDay(new Date());
    const log = await prisma.calorieLog.findUnique({
      where: {
        userId_date: { userId: session.user.id, date: start },
      },
    });
    return NextResponse.json(log ?? null);
  }

  const logs = await prisma.calorieLog.findMany({
    where: {
      userId: session.user.id,
      ...(from && to && {
        date: {
          gte: new Date(from),
          lt: new Date(new Date(to).getTime() + 86400000),
        },
      }),
    },
    orderBy: { date: "asc" },
  });
  return NextResponse.json(logs);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const { calories, date } = postSchema.parse(body);
    const d = date ? startOfDay(new Date(date)) : startOfDay(new Date());
    const log = await prisma.calorieLog.upsert({
      where: {
        userId_date: { userId: session.user.id, date: d },
      },
      create: { userId: session.user.id, date: d, calories },
      update: { calories },
    });
    return NextResponse.json(log);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Помилка" }, { status: 500 });
  }
}
