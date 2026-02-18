"use client";

import { kcalToKj, WEEKLY_PACE_OPTIONS, getMonthlyWeightChangeKg } from "@/lib/calculations";
import { MacroDonut } from "./MacroDonut";

type Profile = {
  goal: string | null;
  targetWeightKg: number | null;
  weightKg: number | null;
  weeklyChangePct: number | null;
  gender: string | null;
  bodyFatPercent: number | null;
  dailyCalorieGoal: number | null;
  tdee: number | null;
} | null;

export function ProfileResults({
  profile,
  activityLabel,
}: {
  profile: Profile;
  activityLabel: string | null;
}) {
  const goal = profile?.goal ?? null;
  const targetKg = profile?.targetWeightKg ?? profile?.weightKg ?? null;
  const calories = profile?.dailyCalorieGoal ?? null;
  const tdee = profile?.tdee ?? null;

  const goalLabels: Record<string, string> = {
    lose: "Схуднути",
    gain: "Набір м'язової маси",
    maintain: "Бути в формі",
  };

  return (
    <div className="space-y-4">
      {activityLabel && (
        <p className="text-sm text-slate-400">
          Рівень активності: <span className="text-slate-300">{activityLabel}</span>
        </p>
      )}

      {goal && (
        <div>
          <p className="text-sm text-slate-400">Хочу</p>
          <p className="font-medium text-white">{goalLabels[goal] ?? goal}</p>
        </div>
      )}

      {(goal === "lose" || goal === "gain") && profile?.weightKg != null && (
        <div className="text-sm text-slate-400">
          Темп:{" "}
          <span className="text-slate-300">
            {WEEKLY_PACE_OPTIONS.find((o) => o.pct === (profile?.weeklyChangePct ?? 0.5))?.label ?? "Помірно"}
          </span>
          {" · "}
          орієнтовно {goal === "lose" ? "−" : "+"}
          {Math.abs(
            getMonthlyWeightChangeKg(
              profile.weightKg,
              profile.weeklyChangePct ?? 0.5,
              goal
            )
          ).toFixed(1)}{" "}
          кг/міс
        </div>
      )}

      {targetKg != null && (
        <div>
          <p className="text-sm text-slate-400">Цільова вага</p>
          <p className="text-xl font-semibold text-white">{targetKg} кг</p>
        </div>
      )}

      {calories != null && (
        <div>
          <p className="text-sm text-slate-400">Рекомендована добова норма калорій</p>
          <p className="text-xl font-semibold text-white">
            {calories.toLocaleString("uk-UA")} ккал
            <span className="ml-1 text-sm font-normal text-slate-400">
              = {kcalToKj(calories).toLocaleString("uk-UA")} кДж
            </span>
          </p>
        </div>
      )}

      {calories != null && goal && (goal === "lose" || goal === "gain" || goal === "maintain") && profile?.weightKg != null && (
        <div className="border-t border-slate-600 pt-4">
          <p className="mb-3 text-sm text-slate-400">Білки (від ваги), жири (мін. норма), вуглеводи (решта калорій)</p>
          <MacroDonut
            calories={calories}
            goal={goal}
            weightKg={profile.weightKg}
            gender={profile.gender === "male" || profile.gender === "female" ? profile.gender : undefined}
            bodyFatPercent={profile.bodyFatPercent ?? undefined}
          />
          <p className="mt-2 text-xs text-slate-500">
            Макроси перераховуються за поточною вагою при збереженні профілю.
          </p>
        </div>
      )}

      {!calories && !targetKg && !goal && (
        <p className="text-slate-500">
          Заповніть дані та оберіть ціль у блоці &quot;Запиши свої дані&quot;, потім збережіть.
        </p>
      )}
    </div>
  );
}
