import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { uk } from "date-fns/locale";
import { getExerciseNameUk } from "@/lib/exerciseNamesUk";

const muscleGroupLabels: Record<string, string> = {
  chest: "Груди",
  back: "Спина",
  shoulders: "Плечі",
  arms: "Руки",
  legs: "Ноги",
  core: "Прес",
  cardio: "Кардіо",
};

function parseJsonArray(str: string | null): string[] {
  if (!str) return [];
  try {
    const a = JSON.parse(str);
    return Array.isArray(a) ? a.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function epley1RM(weightKg: number, reps: number): number {
  if (reps <= 0) return weightKg;
  return weightKg * (1 + reps / 30);
}

export default async function ExercisePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const { id } = await params;
  const exercise = await prisma.exercise.findFirst({
    where: {
      id,
      OR: [{ userId: null }, { userId: session.user.id }],
    },
  });
  if (!exercise) notFound();

  const workoutExercises = await prisma.workoutExercise.findMany({
    where: { exerciseId: id },
    include: {
      workout: true,
      sets: true,
    },
    orderBy: { workout: { date: "desc" } },
    take: 50,
  });

  type DayStat = {
    date: string;
    dateDisplay: string;
    bestVolume: number;
    bestSet: string;
    estimated1RM: number;
  };
  const byDay = new Map<string, DayStat>();
  for (const we of workoutExercises) {
    const d = we.workout.date.toISOString().slice(0, 10);
    if (byDay.has(d)) continue;
    let bestVolume = 0;
    let bestSet = "—";
    let estimated1RM = 0;
    for (const s of we.sets) {
      const vol = s.weightKg * s.reps;
      if (vol > bestVolume) {
        bestVolume = vol;
        bestSet = `${s.weightKg} кг × ${s.reps}`;
        estimated1RM = epley1RM(s.weightKg, s.reps);
      }
      const rm = epley1RM(s.weightKg, s.reps);
      if (rm > estimated1RM) estimated1RM = rm;
    }
    byDay.set(d, {
      date: d,
      dateDisplay: format(we.workout.date, "d MMM yyyy", { locale: uk }),
      bestVolume,
      bestSet,
      estimated1RM,
    });
  }
  const history = Array.from(byDay.values()).sort(
    (a, b) => a.date.localeCompare(b.date)
  );
  const best1RM = history.length
    ? Math.max(...history.map((h) => h.estimated1RM))
    : 0;

  const muscles = parseJsonArray(exercise.muscles);
  const musclesSecondary = parseJsonArray(exercise.musclesSecondary);
  const aliases = parseJsonArray(exercise.aliases);
  const imageUrls = parseJsonArray(exercise.imageUrls);
  const hasImages = imageUrls.length > 0 || exercise.imageUrl;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link
            href="/exercises"
            className="text-sm text-slate-400 hover:text-white hover:underline"
          >
            ← Вправи
          </Link>
          <h1 className="mt-1 text-xl font-bold text-white">{getExerciseNameUk(exercise.name)}</h1>
          <p className="text-slate-400">
            {muscleGroupLabels[exercise.muscleGroup] ?? exercise.muscleGroup}
            {exercise.equipment && ` · ${exercise.equipment}`}
            {exercise.isCustom && " · своя вправа"}
          </p>
        </div>
        {exercise.userId && (
          <Link
            href={`/exercises/${exercise.id}/edit`}
            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
          >
            Редагувати
          </Link>
        )}
      </div>

      {aliases.length > 0 && (
        <section className="rounded-xl bg-slate-800 p-4">
          <h2 className="mb-2 text-sm font-medium text-slate-400">
            Альтернативні назви
          </h2>
          <p className="text-slate-300">{aliases.join(" · ")}</p>
        </section>
      )}

      {hasImages && (
        <section className="rounded-xl bg-slate-800 p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-400">Зображення</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {imageUrls.length > 0
              ? imageUrls.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block aspect-square overflow-hidden rounded-lg bg-slate-700"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </a>
                ))
              : exercise.imageUrl && (
                  <a
                    href={exercise.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block aspect-square overflow-hidden rounded-lg bg-slate-700"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={exercise.imageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </a>
                )}
          </div>
        </section>
      )}

      {(muscles.length > 0 || musclesSecondary.length > 0) && (
        <section className="rounded-xl bg-slate-800 p-4">
          <h2 className="mb-2 text-sm font-medium text-slate-400">М'язи</h2>
          <div className="space-y-2">
            {muscles.length > 0 && (
              <div>
                <span className="text-xs text-slate-500">Основні: </span>
                <span className="text-slate-300">
                  {muscles.join(", ")}
                </span>
              </div>
            )}
            {musclesSecondary.length > 0 && (
              <div>
                <span className="text-xs text-slate-500">Додаткові: </span>
                <span className="text-slate-400">
                  {musclesSecondary.join(", ")}
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {exercise.description && (
        <section className="rounded-xl bg-slate-800 p-4">
          <h2 className="mb-2 text-sm font-medium text-slate-400">Опис</h2>
          <div className="whitespace-pre-wrap text-slate-300 text-sm leading-relaxed">
            {exercise.description}
          </div>
        </section>
      )}

      {exercise.variationCount != null && exercise.variationCount > 0 && (
        <section className="rounded-xl bg-slate-800 p-4">
          <h2 className="mb-1 text-sm font-medium text-slate-400">Варіації</h2>
          <p className="text-slate-300">
            У базі wger для цієї вправи є {exercise.variationCount} варіацій.
          </p>
          {exercise.wgerId != null && (
            <a
              href={`https://wger.de/en/exercise/${exercise.wgerId}/view/`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-emerald-400 hover:underline"
            >
              Переглянути на wger.de →
            </a>
          )}
        </section>
      )}

      {best1RM > 0 && (
        <section className="rounded-xl bg-slate-800 p-4">
          <h2 className="mb-1 text-sm font-medium text-slate-400">
            Орієнтовний 1ПМ
          </h2>
          <p className="text-2xl font-bold text-emerald-400">
            {best1RM.toFixed(1)} кг
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Розрахунок за формулою Еплі (вага × (1 + повтори/30))
          </p>
        </section>
      )}

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold text-white">Історія по вправі</h2>
        {history.length === 0 ? (
          <p className="text-slate-500">
            Ще немає записів. Використайте вправу в тренуванні.
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li
                key={h.date}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-700/50 px-3 py-2"
              >
                <span className="text-slate-300">{h.dateDisplay}</span>
                <span className="font-medium text-white">{h.bestSet}</span>
                {h.estimated1RM > 0 && (
                  <span className="text-sm text-slate-400">
                    ~{h.estimated1RM.toFixed(0)} кг 1ПМ
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
