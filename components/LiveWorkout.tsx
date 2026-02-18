"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Set = { id: string; weightKg: number; reps: number };
type WorkoutExercise = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sets: Set[];
};

export function LiveWorkout({
  workoutId,
  exercises: initialExercises,
}: {
  workoutId: string;
  exercises: WorkoutExercise[];
}) {
  const router = useRouter();
  const [exercises, setExercises] = useState(initialExercises);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [loading, setLoading] = useState(false);

  async function addSet(workoutExerciseId: string) {
    const w = parseFloat(weight);
    const r = parseInt(reps, 10);
    if (Number.isNaN(w) || Number.isNaN(r) || r < 1) return;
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
    setWeight("");
    setReps("");
    setAddingTo(null);
    router.refresh();
  }

  const totalVolume = exercises.reduce(
    (acc, e) =>
      acc + e.sets.reduce((a, s) => a + s.weightKg * s.reps, 0),
    0
  );

  return (
    <div className="space-y-4">
      {exercises.map((ex) => (
        <div key={ex.id} className="rounded-xl bg-slate-800 p-4">
          <h2 className="font-semibold text-white mb-2">{ex.exerciseName}</h2>
          <ul className="space-y-1 mb-3">
            {ex.sets.map((s) => (
              <li key={s.id} className="text-slate-300 text-sm">
                {s.weightKg} кг × {s.reps} повт.
              </li>
            ))}
          </ul>
          {addingTo === ex.id ? (
            <div className="flex gap-2 flex-wrap items-center">
              <input
                type="number"
                placeholder="Вага"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-20 rounded-lg bg-slate-700 px-3 py-2 text-white"
                min={0}
                step={0.5}
              />
              <input
                type="number"
                placeholder="Повтори"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="w-20 rounded-lg bg-slate-700 px-3 py-2 text-white"
                min={1}
              />
              <button
                type="button"
                onClick={() => addSet(ex.id)}
                disabled={loading}
                className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-500 disabled:opacity-50"
              >
                ОК
              </button>
              <button
                type="button"
                onClick={() => { setAddingTo(null); setWeight(""); setReps(""); }}
                className="rounded-lg bg-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-500"
              >
                Скасувати
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTo(ex.id)}
              className="rounded-lg border border-green-500 text-green-400 px-4 py-2 hover:bg-green-500/10"
            >
              + Додати сет
            </button>
          )}
        </div>
      ))}

      <div className="rounded-xl bg-slate-800 p-4 sticky bottom-20 md:bottom-0">
        <p className="text-slate-400">Загальний об'єм</p>
        <p className="text-2xl font-bold text-green-400">{Math.round(totalVolume)} кг</p>
        <button
          type="button"
          onClick={() => router.push("/workouts")}
          className="mt-3 w-full rounded-lg bg-slate-600 py-2 text-white hover:bg-slate-500"
        >
          Завершити тренування
        </button>
      </div>
    </div>
  );
}
