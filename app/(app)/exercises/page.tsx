import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ExercisesClient } from "@/components/ExercisesClient";
import { getPopularOrder } from "@/lib/popularExercises";

export default async function ExercisesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const raw = await prisma.exercise.findMany({
    where: { OR: [{ userId: null }, { userId: session.user.id }] },
    orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      muscleGroup: true,
      type: true,
      imageUrl: true,
      equipment: true,
      isCustom: true,
    },
  });

  const exercises = [...raw].sort((a, b) => {
    const orderA = getPopularOrder(a.name);
    const orderB = getPopularOrder(b.name);
    if (orderA !== orderB) return orderA - orderB;
    if (a.muscleGroup !== b.muscleGroup) return a.muscleGroup.localeCompare(b.muscleGroup);
    return a.name.localeCompare(b.name);
  });

  return <ExercisesClient exercises={exercises} />;
}
