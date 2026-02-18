import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { format, getISODay } from "date-fns";
import { uk } from "date-fns/locale";
import { WorkoutExecution } from "@/components/WorkoutExecution";
import { getExerciseNameUk } from "@/lib/exerciseNamesUk";

async function getProgramTargets(userId: string, workoutDate: Date) {
  const p = (prisma as { program?: { findUnique: (args: unknown) => Promise<{ days: { dayOfWeek: number; exercises: { order: number; targetSets: number; targetReps: string }[] }[] } | null> } }).program;
  if (!p?.findUnique) return null;
  const program = await p.findUnique({
    where: { userId },
    include: {
      days: {
        include: { exercises: { orderBy: { order: "asc" as const } } },
        orderBy: { order: "asc" as const },
      },
    },
  });
  if (!program) return null;
  const dayOfWeek = getISODay(workoutDate);
  const programDay = program.days.find((d: { dayOfWeek: number }) => d.dayOfWeek === dayOfWeek);
  return programDay?.exercises ?? null;
}

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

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

  if (!workout) notFound();

  const programTargets = await getProgramTargets(session.user.id, workout.date);
  const targetByOrder: Record<number, { targetSets: number; targetReps: string }> = {};
  if (programTargets) {
    programTargets.forEach((pe, i) => {
      targetByOrder[i] = { targetSets: pe.targetSets, targetReps: pe.targetReps };
    });
  }

  const exerciseIds = workout.exercises.map((e) => e.exerciseId);
  const otherWorkoutExercises = await prisma.workoutExercise.findMany({
    where: {
      exerciseId: { in: exerciseIds },
      workout: { userId: session.user.id, id: { not: workout.id } },
    },
    select: { id: true, exerciseId: true },
  });
  const weIds = otherWorkoutExercises.map((w) => w.id);
  const lastSets = await prisma.set.findMany({
    where: { workoutExerciseId: { in: weIds } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const lastWeightByExerciseId: Record<string, number> = {};
  const weById = new Map(otherWorkoutExercises.map((w) => [w.id, w]));
  for (const s of lastSets) {
    const we = weById.get(s.workoutExerciseId);
    if (we && lastWeightByExerciseId[we.exerciseId] == null)
      lastWeightByExerciseId[we.exerciseId] = s.weightKg;
  }

  const dayName = format(workout.date, "EEEE", { locale: uk });
  const dayNameCapitalized = dayName.charAt(0).toUpperCase() + dayName.slice(1);

  return (
    <WorkoutExecution
      workoutId={workout.id}
      workoutName={workout.name || format(workout.date, "d MMM yyyy", { locale: uk })}
      workoutDate={workout.date.toISOString()}
      dayName={dayNameCapitalized}
      startedAt={workout.startedAt?.toISOString() ?? null}
      exercises={workout.exercises.map((e, index) => {
        const target = targetByOrder[index];
        return {
          id: e.id,
          exerciseId: e.exerciseId,
          exerciseName: getExerciseNameUk(e.exercise.name),
          sets: e.sets.map((s) => ({ id: s.id, weightKg: s.weightKg, reps: s.reps })),
          lastWeightKg: lastWeightByExerciseId[e.exerciseId] ?? null,
          wgerId: e.exercise.wgerId ?? null,
          targetSets: target?.targetSets ?? null,
          targetReps: target?.targetReps ?? null,
        };
      })}
    />
  );
}
