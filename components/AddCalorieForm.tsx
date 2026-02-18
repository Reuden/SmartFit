"use client";

import { useState, useEffect } from "react";

export function AddCalorieForm({
  initialCalories,
  goal,
}: {
  initialCalories: number | null;
  goal: number | null;
}) {
  const [calories, setCalories] = useState(
    initialCalories != null ? String(initialCalories) : ""
  );
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setCalories(initialCalories != null ? String(initialCalories) : "");
  }, [initialCalories]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = parseInt(calories, 10);
    if (Number.isNaN(v) || v < 0 || v > 10000) return;
    setLoading(true);
    setDone(false);
    const res = await fetch("/api/calories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ calories: v }),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
      window.location.reload();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-2 rounded-xl bg-slate-800 p-4"
    >
      <div>
        <label className="mb-1 block text-sm text-slate-400">
          Калорії сьогодні (ккал)
        </label>
        <input
          type="number"
          min={0}
          max={10000}
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          className="w-28 rounded-lg bg-slate-700 px-3 py-2 text-white"
          placeholder="0"
        />
      </div>
      <button
        type="submit"
        disabled={loading || calories.trim() === ""}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        {loading ? "..." : "Зберегти"}
      </button>
      {goal != null && calories.trim() !== "" && !Number.isNaN(parseInt(calories, 10)) && (
        <span className="text-slate-400">
          Ціль: {goal} · залишилось:{" "}
          <span className="text-white">
            {Math.max(0, goal - parseInt(calories, 10))}
          </span>
        </span>
      )}
      {done && <span className="text-sm text-emerald-400">Збережено</span>}
    </form>
  );
}
