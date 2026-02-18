import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewWorkoutForm } from "@/components/NewWorkoutForm";

const muscleGroupLabels: Record<string, string> = {
  chest: "Груди",
  back: "Спина",
  shoulders: "Плечі",
  arms: "Руки",
  legs: "Ноги",
  core: "Прес",
  cardio: "Кардіо",
};

export default async function NewWorkoutPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const exercises = await prisma.exercise.findMany({
    where: { OR: [{ userId: null }, { userId: session.user.id }] },
    orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Нове тренування</h1>
      <NewWorkoutForm
        exercises={exercises.map((e) => ({
          id: e.id,
          name: e.name,
          muscleGroup: muscleGroupLabels[e.muscleGroup] ?? e.muscleGroup,
        }))}
      />
    </div>
  );
}
