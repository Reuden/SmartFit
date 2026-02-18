import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const muscleGroups = ["chest", "back", "shoulders", "arms", "legs", "core", "cardio"] as const;

const createSchema = z.object({
  name: z.string().min(1),
  muscleGroup: z.enum(muscleGroups),
  type: z.enum(["strength", "cardio"]).optional(),
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const group = searchParams.get("muscleGroup");
  const exercises = await prisma.exercise.findMany({
    where: {
      OR: [{ userId: null }, { userId: session.user.id }],
      ...(group && { muscleGroup: group }),
    },
    orderBy: [{ isCustom: "asc" }, { name: "asc" }],
  });
  return NextResponse.json(exercises);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const { name, muscleGroup, type } = createSchema.parse(body);
    const exercise = await prisma.exercise.create({
      data: {
        name,
        muscleGroup,
        type: type ?? "strength",
        isCustom: true,
        userId: session.user.id,
      },
    });
    return NextResponse.json(exercise);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Помилка" }, { status: 500 });
  }
}
