"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MUSCLE_GROUPS = [
  { value: "chest", label: "Груди" },
  { value: "back", label: "Спина" },
  { value: "shoulders", label: "Плечі" },
  { value: "arms", label: "Руки" },
  { value: "legs", label: "Ноги" },
  { value: "core", label: "Прес" },
  { value: "cardio", label: "Кардіо" },
] as const;

type Props = {
  exerciseId?: string;
  initial?: {
    name: string;
    muscleGroup: string;
    type: string;
    description?: string | null;
    equipment?: string | null;
  };
};

export function ExerciseForm({ exerciseId, initial }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [muscleGroup, setMuscleGroup] = useState(initial?.muscleGroup ?? "chest");
  const [type, setType] = useState<"strength" | "cardio">(
    (initial?.type as "strength" | "cardio") ?? "strength"
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [equipment, setEquipment] = useState(initial?.equipment ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!exerciseId;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const url = isEdit ? `/api/exercises/${exerciseId}` : "/api/exercises";
    const method = isEdit ? "PATCH" : "POST";
    const body = isEdit
      ? {
          name: name.trim() || undefined,
          muscleGroup,
          type,
          description: description.trim() || null,
          equipment: equipment.trim() || null,
        }
      : { name: name.trim(), muscleGroup, type };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);

    if (res.ok) {
      const data = await res.json();
      router.push(`/exercises/${data.id}`);
      router.refresh();
    } else {
      const json = await res.json().catch(() => ({}));
      setError(json?.error ?? "Помилка збереження");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-1">
          Назва вправи
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required={!isEdit}
          className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Наприклад: Жим лежачи"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-400 mb-1">
          Група м&#39;язів
        </label>
        <select
          value={muscleGroup}
          onChange={(e) => setMuscleGroup(e.target.value)}
          className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          {MUSCLE_GROUPS.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-400 mb-1">
          Тип
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setType("strength")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              type === "strength"
                ? "bg-emerald-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Сила
          </button>
          <button
            type="button"
            onClick={() => setType("cardio")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              type === "cardio"
                ? "bg-amber-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Кардіо
          </button>
        </div>
      </div>

      {isEdit && (
        <>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              Обладнання (необов&#39;язково)
            </label>
            <input
              type="text"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Штанга, гантелі..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              Опис (необов&#39;язково)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Короткий опис техніки..."
            />
          </div>
        </>
      )}

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-emerald-600 py-3 font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        {saving ? "Збереження..." : isEdit ? "Зберегти зміни" : "Додати вправу"}
      </button>
    </form>
  );
}
