import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ExerciseForm } from "@/components/ExerciseForm";

export default async function EditExercisePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const { id } = await params;
  const exercise = await prisma.exercise.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!exercise) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/exercises/${id}`}
          className="text-sm text-slate-400 hover:text-white hover:underline"
        >
          ← Вправа
        </Link>
        <h1 className="mt-1 text-xl font-bold text-white">Редагувати вправу</h1>
      </div>
      <ExerciseForm
        exerciseId={exercise.id}
        initial={{
          name: exercise.name,
          muscleGroup: exercise.muscleGroup,
          type: exercise.type,
          description: exercise.description,
          equipment: exercise.equipment,
        }}
      />
    </div>
  );
}
