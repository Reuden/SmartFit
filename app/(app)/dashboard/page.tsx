import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  format,
  startOfDay,
  endOfDay,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  addMonths,
  eachDayOfInterval,
  getISODay,
} from "date-fns";
import { uk } from "date-fns/locale";
import { WeightChart } from "@/components/WeightChart";
import { DashboardClient } from "@/components/DashboardClient";
import { getExerciseNameUk } from "@/lib/exerciseNamesUk";

export type WorkoutDayInfo = { id?: string; completed: boolean };

async function getProgramIfAvailable(userId: string) {
  const p = (prisma as { program?: { findUnique: (args: unknown) => Promise<unknown> } }).program;
  if (!p?.findUnique) return null;
  return p.findUnique({
    where: { userId },
    include: {
      days: {
        include: {
          exercises: {
            include: { exercise: true },
            orderBy: { order: "asc" as const },
          },
        },
        orderBy: { order: "asc" as const },
      },
    },
  });
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const sevenDaysAgo = subDays(todayStart, 6);
  const calendarStart = startOfMonth(subMonths(now, 1));
  const calendarEnd = endOfMonth(addMonths(now, 1));

  const [
    profile,
    calorieToday,
    program,
    workoutsInRange,
    weightLogs7d,
    lastWeightLog,
    workoutsThisWeek,
  ] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: session.user.id } }),
    prisma.calorieLog.findUnique({
      where: {
        userId_date: { userId: session.user.id, date: todayStart },
      },
    }),
    getProgramIfAvailable(session.user.id),
    prisma.workout.findMany({
      where: {
        userId: session.user.id,
        date: { gte: calendarStart, lte: calendarEnd },
      },
      include: {
        exercises: {
          include: { exercise: true, sets: true },
          orderBy: { order: "asc" },
        },
      },
    }),
    prisma.weightLog.findMany({
      where: {
        userId: session.user.id,
        date: { gte: sevenDaysAgo, lte: todayEnd },
      },
      orderBy: { date: "asc" },
    }),
    prisma.weightLog.findFirst({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
    }),
    prisma.workout.count({
      where: {
        userId: session.user.id,
        date: { gte: sevenDaysAgo, lte: todayEnd },
      },
    }),
  ]);

  const workoutByDateStr: Record<string, { id: string; completed: boolean }> = {};
  for (const w of workoutsInRange) {
    const dateStr = format(w.date, "yyyy-MM-dd");
    workoutByDateStr[dateStr] = { id: w.id, completed: !!w.completedAt };
  }

  const programDaysByDayOfWeek = new Map<number, { name: string; dayId: string }>();
  const programTemplatesByDayOfWeek: Record<
    number,
    { name: string; exercises: { exerciseName: string; targetSets: number; targetReps: string }[] }
  > = {};
  if (program) {
    for (const d of program.days) {
      programDaysByDayOfWeek.set(d.dayOfWeek, { name: d.name, dayId: d.id });
      programTemplatesByDayOfWeek[d.dayOfWeek] = {
        name: d.name,
        exercises: d.exercises.map((e) => ({
          exerciseName: getExerciseNameUk(e.exercise.name),
          targetSets: e.targetSets,
          targetReps: e.targetReps,
        })),
      };
    }
  }

  const workoutByDate: Record<string, WorkoutDayInfo> = {};
  const daysInRange = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  for (const date of daysInRange) {
    const dateStr = format(date, "yyyy-MM-dd");
    const dayOfWeek = getISODay(date);
    const programDay = programDaysByDayOfWeek.get(dayOfWeek);
    if (programDay) {
      if (workoutByDateStr[dateStr]) {
        workoutByDate[dateStr] = workoutByDateStr[dateStr];
      } else {
        workoutByDate[dateStr] = { completed: false };
      }
    }
  }

  const workoutsForClient = workoutsInRange.map((w) => ({
    id: w.id,
    dateStr: format(w.date, "yyyy-MM-dd"),
    name: w.name ?? null,
    exercises: w.exercises.map((we) => ({
      exerciseName: getExerciseNameUk(we.exercise.name),
      sets: we.sets.map((s) => ({ weightKg: s.weightKg, reps: s.reps })),
    })),
  }));

  const goal = profile?.dailyCalorieGoal ?? null;
  const consumed = calorieToday?.calories ?? null;
  const remaining =
    goal != null && consumed != null ? Math.max(0, goal - consumed) : null;

  const weightChartData = weightLogs7d.map((l) => ({
    date: l.date.toISOString().slice(0, 10),
    weight: l.weightKg,
  }));

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-2 text-sm font-medium text-slate-400">
          Калорії сьогодні
        </h2>
        {goal != null ? (
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-2xl font-bold text-white">
              {consumed != null ? consumed : "—"} / {goal} ккал
            </span>
            {remaining != null && (
              <span className="text-slate-300">
                залишилось{" "}
                <span className="font-semibold text-emerald-400">{remaining}</span>
              </span>
            )}
            {consumed == null && (
              <Link
                href="/progress"
                className="text-sm text-emerald-400 hover:underline"
              >
                Внести в Прогрес →
              </Link>
            )}
          </div>
        ) : (
          <p className="text-slate-500">
            Вкажіть ціль калорій у{" "}
            <Link href="/profile" className="text-emerald-400 hover:underline">
              Профілі
            </Link>
            .
          </p>
        )}
      </section>

      <DashboardClient
        todayStr={format(now, "yyyy-MM-dd")}
        initialFocus={now}
        workoutByDate={workoutByDate}
        workouts={workoutsForClient}
        programByDayOfWeek={programTemplatesByDayOfWeek}
      />

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-2 text-sm font-medium text-slate-400">
          Прогрес за тиждень
        </h2>
        <div className="flex flex-wrap gap-4">
          <div>
            <span className="text-slate-500">Тренувань </span>
            <span className="font-semibold text-white">{workoutsThisWeek}</span>
          </div>
          <div>
            <span className="text-slate-500">Вага </span>
            <span className="font-semibold text-white">
              {lastWeightLog
                ? `${lastWeightLog.weightKg} кг (${format(lastWeightLog.date, "d MMM", { locale: uk })})`
                : "—"}
            </span>
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-500">Вага за останні 7 днів</p>
        <div className="mt-2">
          <WeightChart data={weightChartData} compact />
        </div>
        <Link
          href="/progress"
          className="mt-2 inline-block text-sm text-emerald-400 hover:underline"
        >
          Графіки та силові показники в Прогрес →
        </Link>
      </section>
    </div>
  );
}
