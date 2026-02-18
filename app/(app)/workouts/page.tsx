import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import { uk } from "date-fns/locale";

export default async function WorkoutsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const workouts = await prisma.workout.findMany({
    where: { userId: session.user.id },
    include: {
      exercises: {
        include: { exercise: true, sets: true },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { date: "desc" },
    take: 30,
  });

  return (
    <div className="space-y-6">
      <p className="text-slate-400">Історія тренувань за планом.</p>
      <Link
        href="/dashboard"
        className="block w-full rounded-xl bg-emerald-600 py-4 text-center text-lg font-semibold text-white hover:bg-emerald-500"
      >
        Почати тренування з плану (Головна)
      </Link>
      {workouts.length === 0 ? (
        <p className="rounded-xl bg-slate-800 p-6 text-center text-slate-400">
          Ще немає тренувань. Оберіть день на головній і натисніть «Почати тренування».
        </p>
      ) : (
        <ul className="space-y-2">
          {workouts.map((w) => {
            const volume = w.exercises.reduce(
              (a, e) => a + e.sets.reduce((b, s) => b + s.weightKg * s.reps, 0),
              0
            );
            return (
              <li key={w.id}>
                <Link
                  href={`/workouts/${w.id}`}
                  className="block rounded-xl bg-slate-800 p-4 hover:bg-slate-700"
                >
                  <div className="flex justify-between">
                    <span className="font-medium text-white">
                      {w.name || format(w.date, "d MMM yyyy", { locale: uk })}
                    </span>
                    <span className="text-slate-400">
                      {format(w.date, "d MMM", { locale: uk })}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-400">
                    {w.exercises.length} вправ
                    {volume > 0 && ` · ${Math.round(volume)} кг об'єму`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
