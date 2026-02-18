import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays, startOfDay } from "date-fns";
import { WeightChart } from "@/components/WeightChart";
import { StrengthChart } from "@/components/StrengthChart";
import { CalorieChart } from "@/components/CalorieChart";
import { AddWeightForm } from "@/components/AddWeightForm";
import { AddCalorieForm } from "@/components/AddCalorieForm";

export default async function ProgressPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);
  const todayStart = startOfDay(now);

  const [profile, weightLogs, calorieLogs, calorieToday, workouts] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: session.user.id } }),
    prisma.weightLog.findMany({
      where: { userId: session.user.id, date: { gte: thirtyDaysAgo } },
      orderBy: { date: "asc" },
    }),
    prisma.calorieLog.findMany({
      where: {
        userId: session.user.id,
        date: { gte: thirtyDaysAgo },
      },
      orderBy: { date: "asc" },
    }),
    prisma.calorieLog.findUnique({
      where: {
        userId_date: { userId: session.user.id, date: todayStart },
      },
    }),
    prisma.workout.findMany({
      where: { userId: session.user.id, date: { gte: thirtyDaysAgo } },
      include: {
        exercises: {
          include: { exercise: true, sets: true },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  const exerciseBest: Record<string, { date: string; value: number }[]> = {};
  for (const w of workouts) {
    const d = w.date.toISOString().slice(0, 10);
    for (const e of w.exercises) {
      if (e.sets.length === 0) continue;
      const best = Math.max(
        ...e.sets.map((s) => s.weightKg * s.reps),
        ...e.sets.map((s) => s.weightKg)
      );
      const key = e.exercise.name;
      if (!exerciseBest[key]) exerciseBest[key] = [];
      exerciseBest[key].push({ date: d, value: best });
    }
  }

  const calorieChartData = calorieLogs.map((l) => ({
    date: l.date.toISOString().slice(0, 10),
    calories: l.calories,
  }));

  return (
    <div className="space-y-6">
      <p className="text-slate-400">Як я просуваюсь?</p>

      <AddWeightForm />
      <AddCalorieForm
        initialCalories={calorieToday?.calories ?? null}
        goal={profile?.dailyCalorieGoal ?? null}
      />

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold text-white">Калорії</h2>
        <CalorieChart data={calorieChartData} />
      </section>

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold text-white">Вага тіла</h2>
        <WeightChart
          data={weightLogs.map((l) => ({
            date: l.date.toISOString().slice(0, 10),
            weight: l.weightKg,
          }))}
        />
      </section>

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold text-white">
          Сила (найкращий сет по вправах)
        </h2>
        <StrengthChart data={exerciseBest} />
      </section>
    </div>
  );
}
