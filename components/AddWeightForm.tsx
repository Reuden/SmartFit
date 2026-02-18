"use client";

import { useState } from "react";

export function AddWeightForm() {
  const [weight, setWeight] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const w = parseFloat(weight);
    if (Number.isNaN(w) || w < 30 || w > 300) return;
    setLoading(true);
    setDone(false);
    const res = await fetch("/api/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weightKg: w }),
    });
    setLoading(false);
    if (res.ok) {
      setWeight("");
      setDone(true);
      window.location.reload();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-slate-800 p-4 flex gap-2 flex-wrap items-end">
      <div>
        <label className="block text-sm text-slate-400 mb-1">Вага (кг)</label>
        <input
          type="number"
          min={30}
          max={300}
          step={0.1}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="w-24 rounded-lg bg-slate-700 px-3 py-2 text-white"
        />
      </div>
      <button
        type="submit"
        disabled={loading || !weight}
        className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-500 disabled:opacity-50"
      >
        {loading ? "..." : "Додати"}
      </button>
      {done && <span className="text-green-400 text-sm">Додано</span>}
    </form>
  );
}
