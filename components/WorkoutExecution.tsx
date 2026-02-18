"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const REST_DEFAULT_SEC = 90;

type SetRow = { id: string; weightKg: number; reps: number };
type ExerciseState = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sets: SetRow[];
  lastWeightKg: number | null;
  wgerId: number | null;
  targetSets: number | null;
  targetReps: string | null;
};
type DraftSet = { reps: string; weightKg: string };

export function WorkoutExecution({
  workoutId,
  workoutName,
  workoutDate,
  dayName,
  startedAt,
  exercises: initialExercises,
}: {
  workoutId: string;
  workoutName: string;
  workoutDate: string;
  dayName: string;
  startedAt: string | null;
  exercises: (Omit<ExerciseState, "lastWeightKg" | "wgerId" | "targetSets" | "targetReps"> & {
    lastWeightKg: number | null;
    wgerId?: number | null;
    targetSets?: number | null;
    targetReps?: string | null;
  })[];
}) {
  const router = useRouter();
  const [exercises, setExercises] = useState<ExerciseState[]>(
    initialExercises.map((e) => ({
      ...e,
      sets: e.sets,
      lastWeightKg: e.lastWeightKg,
      wgerId: e.wgerId ?? null,
      targetSets: e.targetSets ?? null,
      targetReps: e.targetReps ?? null,
    }))
  );
  const [draftByWeId, setDraftByWeId] = useState<Record<string, DraftSet>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSec, setRestSec] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [completedAt, setCompletedAt] = useState<string | null>(null);

  const totalExercises = exercises.length;
  const completedExercises = exercises.filter((e) => e.sets.length > 0).length;
  const progressPct = totalExercises ? Math.round((completedExercises / totalExercises) * 100) : 0;

  const totalVolume = exercises.reduce(
    (acc, e) => acc + e.sets.reduce((a, s) => a + s.weightKg * s.reps, 0),
    0
  );

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!startedAt) {
      fetch(`/api/workouts/${workoutId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startedAt: new Date().toISOString() }),
      }).then(() => {});
    }
  }, [workoutId, startedAt]);

  useEffect(() => {
    const start = startedAt ? new Date(startedAt).getTime() : Date.now();
    const tick = () => setElapsedSec(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  useEffect(() => {
    if (restSec == null || restSec <= 0) return;
    const id = setInterval(() => setRestSec((s) => (s == null || s <= 1 ? null : s - 1)), 1000);
    return () => clearInterval(id);
  }, [restSec]);

  const addDraft = useCallback((workoutExerciseId: string) => {
    setDraftByWeId((prev) => ({
      ...prev,
      [workoutExerciseId]: { reps: "", weightKg: "" },
    }));
  }, []);

  const setDraftField = useCallback(
    (workoutExerciseId: string, field: "reps" | "weightKg", value: string) => {
      setDraftByWeId((prev) => ({
        ...prev,
        [workoutExerciseId]: { ...prev[workoutExerciseId], [field]: value },
      }));
    },
    []
  );

  const saveSetAndStartRest = useCallback(
    async (workoutExerciseId: string) => {
      const d = draftByWeId[workoutExerciseId];
      if (!d) return;
      const w = parseFloat(d.weightKg.replace(",", "."));
      const r = parseInt(d.reps, 10);
      if (Number.isNaN(w) || w < 0 || Number.isNaN(r) || r < 1) return;
      setLoading(true);
      const res = await fetch(`/api/workouts/${workoutId}/sets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workoutExerciseId, weightKg: w, reps: r }),
      });
      setLoading(false);
      if (!res.ok) return;
      const newSet = await res.json();
      setExercises((prev) =>
        prev.map((e) =>
          e.id === workoutExerciseId
            ? { ...e, sets: [...e.sets, newSet] }
            : e
        )
      );
      setDraftByWeId((prev => {
        const next = { ...prev };
        delete next[workoutExerciseId];
        return next;
      }));
      setRestSec(REST_DEFAULT_SEC);
      router.refresh();
    },
    [workoutId, draftByWeId, router]
  );

  const finishWorkout = useCallback(async () => {
    const res = await fetch(`/api/workouts/${workoutId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completedAt: true }),
    });
    if (!res.ok) return;
    setCompletedAt(new Date().toISOString());
    setShowSummary(true);
    router.refresh();
  }, [workoutId, router]);

  const caloriesEstimate = Math.round(totalVolume * 0.05 + (elapsedSec / 60) * 4);

  if (showSummary) {
    return (
      <div className="space-y-6 rounded-xl bg-slate-800 p-6 text-center">
        <h2 className="text-xl font-bold text-emerald-400">Тренування завершено</h2>
        <dl className="space-y-2 text-left max-w-xs mx-auto">
          <div className="flex justify-between">
            <dt className="text-slate-400">Загальний обʼєм</dt>
            <dd className="font-semibold text-white">{Math.round(totalVolume).toLocaleString("uk-UA")} кг</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Час</dt>
            <dd className="font-semibold text-white">{formatTime(elapsedSec)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Спалено</dt>
            <dd className="font-semibold text-white">~{caloriesEstimate} ккал</dd>
          </div>
        </dl>
        <div className="flex flex-col gap-2 pt-4">
          <Link
            href="/dashboard"
            className="rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500"
          >
            На головну
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Sticky header — контекст */}
      <header className="sticky top-14 z-20 -mx-1 rounded-xl bg-slate-800/95 p-4 backdrop-blur md:top-14">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-400">{dayName}</p>
            <h1 className="text-lg font-bold uppercase tracking-wide text-white">
              {workoutName}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Прогрес: {progressPct}% ({completedExercises}/{totalExercises} вправ)
            </p>
            <p className="text-2xl font-mono font-semibold text-emerald-400 tabular-nums">
              Час: {formatTime(elapsedSec)}
            </p>
            <p className="text-sm text-slate-500">
              Обʼєм: {Math.round(totalVolume).toLocaleString("uk-UA")} кг
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-700 hover:text-white"
            >
              Вийти
            </Link>
            <button
              type="button"
              onClick={finishWorkout}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Завершити тренування
            </button>
          </div>
        </div>
      </header>

      {/* Rest timer */}
      {restSec != null && restSec > 0 && (
        <div className="sticky top-[7.5rem] z-10 rounded-xl bg-amber-900/90 p-4 backdrop-blur">
          <p className="text-center text-lg font-semibold text-amber-200">
            Відпочинок {formatTime(restSec)}
          </p>
          <div className="mt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setRestSec((s) => (s ?? 0) + 15)}
              className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
            >
              +15 сек
            </button>
            <button
              type="button"
              onClick={() => setRestSec(null)}
              className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-500"
            >
              Пропустити
            </button>
          </div>
        </div>
      )}

      {/* Картки вправ */}
      {exercises.map((ex) => {
        const draft = draftByWeId[ex.id];
        const recommended = ex.lastWeightKg != null ? ex.lastWeightKg + 2.5 : null;
        const targetLabel =
          ex.targetSets != null && ex.targetReps
            ? `${ex.targetSets}×${ex.targetReps}`
            : null;

        return (
          <section
            key={ex.id}
            id={`ex-${ex.id}`}
            className="rounded-xl bg-slate-800 p-4 scroll-mt-32"
          >
            <h2 className="sticky top-[7.5rem] z-10 -mx-4 -mt-4 mb-3 flex items-center gap-2 rounded-t-xl bg-slate-800 px-4 py-3 text-base font-semibold text-white md:top-[7.5rem]">
              {ex.exerciseName}
            </h2>
            <div className="mb-3 rounded-lg bg-slate-700/50 px-3 py-2 text-sm">
              {targetLabel ? (
                <p className="font-medium text-emerald-400">
                  План: {targetLabel} <span className="text-slate-500 font-normal">(підходи × повторів)</span>
                </p>
              ) : (
                <p className="text-slate-500">План не задано — вкажи підходи й повторі вручну</p>
              )}
              {(ex.lastWeightKg != null || recommended != null) && (
                <p className="mt-1 text-slate-400">
                  {ex.lastWeightKg != null && `Минулого разу: ${ex.lastWeightKg} кг`}
                  {recommended != null && (
                    <>
                      {ex.lastWeightKg != null ? " · " : ""}
                      <span className="text-emerald-400">Рекомендовано: {recommended} кг</span>
                    </>
                  )}
                </p>
              )}
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500">
                  <th className="text-left font-medium">Сет</th>
                  <th className="text-left font-medium">Повтори</th>
                  <th className="text-left font-medium">Вага</th>
                  <th className="w-10 text-right font-medium">✔</th>
                </tr>
              </thead>
              <tbody>
                {ex.sets.map((s, i) => (
                  <tr key={s.id} className="border-t border-slate-700/50 text-slate-200">
                    <td className="py-1.5">{i + 1}</td>
                    <td>{s.reps}</td>
                    <td>{s.weightKg} кг</td>
                    <td className="text-right">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-emerald-600/30 text-emerald-400">✓</span>
                    </td>
                  </tr>
                ))}
                {draft && (
                  <tr className="border-t border-slate-700/50">
                    <td className="py-1.5">{ex.sets.length + 1}</td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        placeholder="Повтори"
                        value={draft.reps}
                        onChange={(e) => setDraftField(ex.id, "reps", e.target.value)}
                        className="w-16 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-white"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        placeholder="Вага"
                        value={draft.weightKg}
                        onChange={(e) => setDraftField(ex.id, "weightKg", e.target.value)}
                        className="w-20 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-white"
                      />
                      <span className="ml-1 text-slate-500">кг</span>
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        disabled={loading || !draft.reps.trim() || !draft.weightKg.trim()}
                        onClick={() => saveSetAndStartRest(ex.id)}
                        className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-500 text-slate-400 hover:border-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-400 disabled:opacity-50"
                        title="Зберегти сет"
                      >
                        ✓
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {!draft ? (
                <button
                  type="button"
                  onClick={() => addDraft(ex.id)}
                  className="flex items-center gap-1 rounded-lg border border-emerald-500/50 px-3 py-1.5 text-sm text-emerald-400 hover:bg-emerald-500/10"
                >
                  <span className="text-lg leading-none">+</span> Додати сет
                </button>
              ) : null}
              {ex.wgerId != null && (
                <a
                  href={`https://wger.de/en/exercise/${ex.wgerId}/view/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-slate-500 hover:text-emerald-400"
                >
                  ▶ Відео техніки
                </a>
              )}
            </div>
          </section>
        );
      })}

    </div>
  );
}
