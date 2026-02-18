"use client";

import Link from "next/link";
import { getExerciseNameUk } from "@/lib/exerciseNamesUk";

const MUSCLE_LABELS: Record<string, string> = {
  chest: "Груди",
  back: "Спина",
  shoulders: "Плечі",
  arms: "Руки",
  legs: "Ноги",
  core: "Прес",
  cardio: "Кардіо",
};

type ExerciseCardProps = {
  id: string;
  name: string;
  muscleGroup: string;
  type: string;
  imageUrl: string | null;
  equipment: string | null;
  isCustom?: boolean;
  compact?: boolean;
};

export function ExerciseCard({
  id,
  name,
  muscleGroup,
  type,
  imageUrl,
  equipment,
  isCustom,
  compact,
}: ExerciseCardProps) {
  const displayName = getExerciseNameUk(name);
  const groupLabel = MUSCLE_LABELS[muscleGroup] ?? muscleGroup;
  const typeLabel = type === "cardio" ? "Кардіо" : "Сила";
  const equipmentShort = equipment
    ? equipment.split(",").map((e) => e.trim())[0]
    : null;

  return (
    <Link
      href={`/exercises/${id}`}
      className={`group block rounded-xl bg-slate-800 overflow-hidden transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${compact ? "" : "border border-slate-700"}`}
    >
      {compact ? (
        <div className="flex gap-3 p-3">
          {imageUrl && (
            <div className="relative shrink-0 w-16 h-16 rounded-lg bg-slate-700 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="" className="object-cover w-full h-full" loading="lazy" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium text-white truncate group-hover:text-emerald-400">{displayName}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <span className="inline-flex rounded bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">{groupLabel}</span>
              <span className={`inline-flex rounded px-1.5 py-0.5 text-xs ${type === "cardio" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}>{typeLabel}</span>
              {equipmentShort && <span className="inline-flex rounded bg-slate-600 px-1.5 py-0.5 text-xs text-slate-400 truncate max-w-[120px]">{equipmentShort}</span>}
              {isCustom && <span className="text-xs text-slate-500">своя</span>}
            </div>
          </div>
        </div>
      ) : (
        <>
          {imageUrl && (
            <div className="aspect-video w-full bg-slate-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="" className="object-cover w-full h-full" loading="lazy" />
            </div>
          )}
          <div className="p-3">
            <p className="font-medium text-white line-clamp-2 group-hover:text-emerald-400">{displayName}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex rounded bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">{groupLabel}</span>
              <span className={`inline-flex rounded px-1.5 py-0.5 text-xs ${type === "cardio" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}>{typeLabel}</span>
              {equipmentShort && <span className="inline-flex rounded bg-slate-600 px-1.5 py-0.5 text-xs text-slate-400 truncate max-w-[120px]">{equipmentShort}</span>}
              {isCustom && <span className="text-xs text-slate-500">своя</span>}
            </div>
          </div>
        </>
      )}
    </Link>
  );
}
