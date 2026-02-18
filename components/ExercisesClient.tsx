"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExerciseCard } from "./ExerciseCard";

const PAGE_SIZE = 48;

const MUSCLE_ORDER = ["chest", "back", "shoulders", "arms", "legs", "core", "cardio"];
const MUSCLE_LABELS: Record<string, string> = {
  chest: "Груди",
  back: "Спина",
  shoulders: "Плечі",
  arms: "Руки",
  legs: "Ноги",
  core: "Прес",
  cardio: "Кардіо",
};

type ExerciseItem = {
  id: string;
  name: string;
  muscleGroup: string;
  type: string;
  imageUrl: string | null;
  equipment: string | null;
  isCustom: boolean;
};

export function ExercisesClient({ exercises }: { exercises: ExerciseItem[] }) {
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [equipmentFilter, setEquipmentFilter] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const uniqueEquipment = useMemo(() => {
    const set = new Set<string>();
    exercises.forEach((e) => {
      if (e.equipment) {
        e.equipment.split(",").forEach((x) => set.add(x.trim()));
      }
    });
    return Array.from(set).filter(Boolean).sort();
  }, [exercises]);

  const filtered = useMemo(() => {
    let list = exercises;
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          (e.equipment?.toLowerCase().includes(q) ?? false)
      );
    }
    if (muscleFilter) list = list.filter((e) => e.muscleGroup === muscleFilter);
    if (typeFilter) list = list.filter((e) => e.type === typeFilter);
    if (equipmentFilter) {
      list = list.filter(
        (e) =>
          e.equipment?.split(",").some((x) => x.trim() === equipmentFilter)
      );
    }
    return list;
  }, [exercises, search, muscleFilter, typeFilter, equipmentFilter]);

  const visible = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );
  const hasMore = visible.length < filtered.length;

  const clearFilters = () => {
    setSearch("");
    setMuscleFilter(null);
    setTypeFilter(null);
    setEquipmentFilter(null);
    setVisibleCount(PAGE_SIZE);
  };
  const hasFilters = muscleFilter || typeFilter || equipmentFilter || search.trim();

  const loadMore = () => {
    setVisibleCount((n) => n + PAGE_SIZE);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-slate-400">База вправ з wger + свої</span>
        <Link
          href="/exercises/new"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Додати свою вправу
        </Link>
      </div>
      {/* Фільтри зверху — Груди / Спина / Ноги / Плечі / Руки / Прес / Кардіо */}
      <div className="sticky top-14 z-10 -mx-1 rounded-xl bg-slate-900/98 p-3 backdrop-blur sm:top-16">
        <div className="flex flex-wrap gap-2">
          {MUSCLE_ORDER.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setMuscleFilter(muscleFilter === g ? null : g);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                muscleFilter === g
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {MUSCLE_LABELS[g]}
            </button>
          ))}
        </div>

        {/* Комбіновані фільтри: тип + обладнання + пошук */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Пошук..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="w-32 min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:max-w-xs"
            aria-label="Пошук вправ"
          />
          <span className="text-xs text-slate-500">Тип:</span>
          <button
            type="button"
            onClick={() => {
              setTypeFilter(typeFilter === "strength" ? null : "strength");
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              typeFilter === "strength"
                ? "bg-emerald-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Сила
          </button>
          <button
            type="button"
            onClick={() => {
              setTypeFilter(typeFilter === "cardio" ? null : "cardio");
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              typeFilter === "cardio"
                ? "bg-amber-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Кардіо
          </button>
          {uniqueEquipment.length > 0 && (
            <select
              value={equipmentFilter ?? ""}
              onChange={(e) => {
                setEquipmentFilter(e.target.value || null);
                setVisibleCount(PAGE_SIZE);
              }}
              className="rounded-full border-0 bg-slate-700 px-3 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">Обладнання: всі</option>
              {uniqueEquipment.slice(0, 25).map((eq) => (
                <option key={eq} value={eq}>
                  {eq}
                </option>
              ))}
            </select>
          )}
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-700 hover:text-white"
            >
              Скинути
            </button>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Показано {visible.length} з {filtered.length}{" "}
            {filtered.length === 1 ? "вправи" : "вправ"}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-lg px-2 py-1 text-xs ${
                viewMode === "grid"
                  ? "bg-slate-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Сітка
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-lg px-2 py-1 text-xs ${
                viewMode === "list"
                  ? "bg-slate-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Список
            </button>
          </div>
        </div>
      </div>

      {/* Картки вправ — рендеримо тільки visible */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-slate-800 p-8 text-center text-slate-500">
          Нічого не знайдено. Змініть фільтри або пошук.
        </div>
      ) : (
        <>
          <div
            className={
              viewMode === "grid"
                ? "grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
                : "space-y-2"
            }
          >
            {visible.map((ex) => (
              <ExerciseCard
                key={ex.id}
                id={ex.id}
                name={ex.name}
                muscleGroup={ex.muscleGroup}
                type={ex.type}
                imageUrl={ex.imageUrl}
                equipment={ex.equipment}
                isCustom={ex.isCustom}
                compact={viewMode === "list"}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center py-4">
              <button
                type="button"
                onClick={loadMore}
                className="rounded-xl bg-slate-700 px-6 py-3 text-sm font-medium text-white hover:bg-slate-600"
              >
                Показати ще ({filtered.length - visible.length} залишилось)
              </button>
            </div>
          )}
        </>
      )}

      <div className="pt-2">
        <Link
          href="/workouts/new"
          className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Додати вправу в тренування →
        </Link>
      </div>
    </div>
  );
}
