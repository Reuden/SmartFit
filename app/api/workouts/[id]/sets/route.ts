import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const setSchema = z.object({
  workoutExerciseId: z.string(),
  weightKg: z.number().min(0),
  reps: z.number().int().min(1),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: workoutId } = await params;
  const workout = await prisma.workout.findFirst({
    where: { id: workoutId, userId: session.user.id },
    include: { exercises: true },
  });
  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const body = await req.json();
    const { workoutExerciseId, weightKg, reps } = setSchema.parse(body);
    const we = workout.exercises.find((e) => e.id === workoutExerciseId);
    if (!we) return NextResponse.json({ error: "Workout exercise not found" }, { status: 400 });
    const set = await prisma.set.create({
      data: { workoutExerciseId, weightKg, reps },
    });
    return NextResponse.json(set);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Помилка" }, { status: 500 });
  }
}
