"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getExerciseNameUk } from "@/lib/exerciseNamesUk";

type ExerciseOption = { id: string; name: string; muscleGroup: string };

export function NewWorkoutForm({ exercises }: { exercises: ExerciseOption[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  function toggle(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    setLoading(true);
    const res = await fetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim() || undefined,
        date: new Date().toISOString(),
        exerciseIds: selectedIds,
      }),
    });
    setLoading(false);
    if (!res.ok) return;
    const workout = await res.json();
    router.push(`/workouts/${workout.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-slate-400">Назва (необов'язково)</label>
        <input
          type="text"
          placeholder="Наприклад: Груди + Спина"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-lg bg-slate-800 px-4 py-2 text-white"
        />
      </div>
      <div>
        <label className="block text-sm text-slate-400 mb-2">Оберіть вправи</label>
        <ul className="max-h-64 overflow-y-auto rounded-xl bg-slate-800 p-2 space-y-1">
          {exercises.map((ex) => (
            <li key={ex.id}>
              <label className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(ex.id)}
                  onChange={() => toggle(ex.id)}
                  className="rounded border-slate-600 text-green-600"
                />
                <span className="text-white">{getExerciseNameUk(ex.name)}</span>
                <span className="text-slate-500 text-sm">{ex.muscleGroup}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="submit"
        disabled={loading || selectedIds.length === 0}
        className="w-full rounded-xl bg-green-600 py-4 text-lg font-semibold text-white hover:bg-green-500 disabled:opacity-50"
      >
        {loading ? "Створення..." : "Почати тренування"}
      </button>
    </form>
  );
}
