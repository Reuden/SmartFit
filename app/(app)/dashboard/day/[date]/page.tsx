import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { format, startOfDay, endOfDay } from "date-fns";
import { uk } from "date-fns/locale";

export default async function DashboardDayPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const { date: dateStr } = await params;
  let dayStart: Date;
  try {
    dayStart = startOfDay(new Date(dateStr));
  } catch {
    redirect("/dashboard");
  }
  const dayEnd = endOfDay(dayStart);

  const workout = await prisma.workout.findFirst({
    where: {
      userId: session.user.id,
      date: { gte: dayStart, lte: dayEnd },
    },
  });

  if (workout) {
    redirect(`/workouts/${workout.id}`);
  }

  return (
    <div className="space-y-6">
      <p className="text-slate-400">
        {format(dayStart, "EEEE, d MMMM yyyy", { locale: uk })}
      </p>
      <section className="rounded-xl bg-slate-800 p-6 text-center">
        <p className="text-lg font-medium text-slate-300">Відпочинок</p>
        <p className="mt-1 text-sm text-slate-500">
          У цей день тренування не заплановано.
        </p>
        <Link
          href="/workouts/new"
          className="mt-4 inline-block rounded-xl bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-500"
        >
          Почати тренування
        </Link>
      </section>
      <Link
        href="/dashboard"
        className="block text-center text-sm text-emerald-400 hover:underline"
      >
        ← На головну
      </Link>
    </div>
  );
}
