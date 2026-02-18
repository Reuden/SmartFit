"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, parseISO, getISODay } from "date-fns";
import { uk } from "date-fns/locale";

export type WorkoutForDay = {
  id: string;
  dateStr: string;
  name: string | null;
  exercises: {
    exerciseName: string;
    sets: { weightKg: number; reps: number }[];
  }[];
};

export type ProgramDayTemplate = {
  name: string;
  exercises: { exerciseName: string; targetSets: number; targetReps: string }[];
};

export function DayDetails({
  selectedDateStr,
  workouts,
  programByDayOfWeek,
}: {
  selectedDateStr: string;
  workouts: WorkoutForDay[];
  programByDayOfWeek: Record<number, ProgramDayTemplate>;
}) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);

  const workout = workouts.find((w) => w.dateStr === selectedDateStr);
  let dayOfWeek: number;
  try {
    dayOfWeek = getISODay(parseISO(selectedDateStr));
  } catch {
    dayOfWeek = 0;
  }
  const template = programByDayOfWeek[dayOfWeek];

  let dayName: string;
  try {
    dayName = format(parseISO(selectedDateStr), "EEEE", { locale: uk });
    dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  } catch {
    dayName = selectedDateStr;
  }

  async function startFromProgram() {
    if (!template) return;
    setStarting(true);
    try {
      const res = await fetch("/api/workouts/from-program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: selectedDateStr }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data?.error ?? "Помилка");
        return;
      }
      const w = await res.json();
      router.push(`/workouts/${w.id}`);
      router.refresh();
    } finally {
      setStarting(false);
    }
  }

  return (
    <section
      key={selectedDateStr}
      className="rounded-xl bg-slate-800 p-4 transition-all duration-200 ease-out"
      aria-live="polite"
    >
      {workout ? (
        <>
          <p className="text-sm text-slate-400">{dayName}</p>
          <h2 className="mt-1 text-lg font-bold uppercase tracking-wide text-white">
            {workout.name || "Тренування"}
          </h2>
          <ul className="mt-3 space-y-1.5">
            {workout.exercises.map((ex, i) => {
              const sets = ex.sets;
              const summary =
                sets.length > 0
                  ? `${sets.length}×${sets[0].reps} (${sets[0].weightKg} кг)`
                  : "заплановано";
              return (
                <li key={i} className="text-slate-200">
                  • {ex.exerciseName} — {summary}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            Очікувана витрата: ~350–450 ккал
          </p>
          <Link
            href={`/workouts/${workout.id}`}
            className="mt-4 block w-full rounded-xl bg-emerald-600 py-3 text-center font-semibold text-white hover:bg-emerald-500"
          >
            {workout.exercises.some((e) => e.sets.length > 0) ? "Продовжити тренування" : "Почати тренування"}
          </Link>
        </>
      ) : template ? (
        <>
          <p className="text-sm text-slate-400">{dayName}</p>
          <h2 className="mt-1 text-lg font-bold uppercase tracking-wide text-white">
            {template.name}
          </h2>
          <ul className="mt-3 space-y-1.5">
            {template.exercises.map((ex, i) => (
              <li key={i} className="text-slate-200">
                • {ex.exerciseName} — {ex.targetSets}×{ex.targetReps}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            Очікувана витрата: ~350–450 ккал
          </p>
          <button
            type="button"
            onClick={startFromProgram}
            disabled={starting}
            className="mt-4 block w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {starting ? "Створення…" : "Почати тренування"}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-400">{dayName}</p>
          <h2 className="mt-1 text-lg font-bold uppercase tracking-wide text-slate-300">
            Відпочинок
          </h2>
          <div className="mt-3 space-y-2 text-sm text-slate-400">
            <p className="font-medium text-slate-300">Рекомендація:</p>
            <ul className="list-inside list-disc space-y-0.5">
              <li>20 хв ходьби</li>
              <li>Розтяжка 10 хв</li>
              <li>Вода 2–3 л</li>
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
