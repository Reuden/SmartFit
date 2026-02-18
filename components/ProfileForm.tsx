"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ACTIVITY_LEVELS,
  WEEKLY_PACE_OPTIONS,
  bodyFatFromMeasurements,
  getMonthlyWeightChangeKg,
  kcalToKj,
  BMI_CATEGORIES,
} from "@/lib/calculations";
import { ProfileResults } from "@/components/ProfileResults";

type Profile = {
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  gender: string | null;
  goal: string | null;
  activityLevel: string | null;
  bodyFatPercent: number | null;
  neckCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
  targetWeightKg: number | null;
  weeklyChangePct: number | null;
  dailyCalorieGoal: number | null;
  bmr: number | null;
  tdee: number | null;
} | null;

type BMICategory = { id: string; min: number; max: number; label: string };

type Results = {
  profile: Profile;
  bmi: number | null;
  bmiCategory: BMICategory | null;
  whr: number | null;
  whrHealthy: boolean | null;
};

export function ProfileForm({
  initial,
  results,
  activityLabel,
}: {
  initial: Profile;
  results: Results;
  activityLabel: string | null;
}) {
  const [age, setAge] = useState(initial?.age?.toString() ?? "");
  const [heightCm, setHeightCm] = useState(initial?.heightCm?.toString() ?? "170");
  const [weightKg, setWeightKg] = useState(initial?.weightKg?.toString() ?? "70");
  const [gender, setGender] = useState(initial?.gender ?? "");
  const [goal, setGoal] = useState(initial?.goal ?? "");
  const [activityLevel, setActivityLevel] = useState(initial?.activityLevel ?? "");
  const hasMeasurements = !!(initial?.neckCm && initial?.waistCm && (initial?.hipCm || initial?.gender === "male"));
  const [bodyFatSource, setBodyFatSource] = useState<"manual" | "measurements">(
    hasMeasurements ? "measurements" : "manual"
  );
  const [bodyFatPercent, setBodyFatPercent] = useState(initial?.bodyFatPercent?.toString() ?? "");
  const [neckCm, setNeckCm] = useState(initial?.neckCm?.toString() ?? "");
  const [waistCm, setWaistCm] = useState(initial?.waistCm?.toString() ?? "");
  const [hipCm, setHipCm] = useState(initial?.hipCm?.toString() ?? "");
  const [targetWeightKg, setTargetWeightKg] = useState(
    initial?.targetWeightKg?.toString() ?? initial?.weightKg?.toString() ?? "70"
  );
  const [weeklyChangePct, setWeeklyChangePct] = useState<0.25 | 0.5 | 0.75>(
    initial?.weeklyChangePct === 0.25 || initial?.weeklyChangePct === 0.5 || initial?.weeklyChangePct === 0.75
      ? initial.weeklyChangePct
      : 0.5
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<"ok" | "err" | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setErrorText(null);
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        age: age ? parseInt(age, 10) : undefined,
        heightCm: heightCm ? parseFloat(heightCm) : undefined,
        weightKg: weightKg ? parseFloat(weightKg) : undefined,
        gender: gender || undefined,
        goal: goal || undefined,
        activityLevel: activityLevel || undefined,
        bodyFatSource,
        bodyFatPercent: bodyFatSource === "manual" && bodyFatPercent ? parseFloat(bodyFatPercent) : undefined,
        neckCm: bodyFatSource === "measurements" && neckCm ? parseFloat(neckCm) : undefined,
        waistCm: bodyFatSource === "measurements" && waistCm ? parseFloat(waistCm) : undefined,
        hipCm: bodyFatSource === "measurements" && hipCm ? parseFloat(hipCm) : undefined,
        targetWeightKg: targetWeightKg ? parseFloat(targetWeightKg) : undefined,
        weeklyChangePct: goal === "lose" || goal === "gain" ? weeklyChangePct : undefined,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMessage("ok");
      setTimeout(() => setMessage(null), 2000);
      router.refresh();
    } else {
      setMessage("err");
      const json = await res.json().catch(() => ({}));
      setErrorText(json?.error ?? json?.details?.map((d: { message?: string }) => d.message).join(", ") ?? "Помилка збереження");
    }
  }

  const hNum = parseFloat(heightCm) || 170;
  const wNum = parseFloat(weightKg) || 70;
  const tNum = parseFloat(targetWeightKg) || wNum;
  const { profile, bmi, bmiCategory, whr, whrHealthy } = results;

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-3"
    >
      {/* Колонка 1: Я */}
      <section className="flex min-h-0 flex-col rounded-xl bg-slate-800 p-4">
        <h2 className="mb-4 text-base font-semibold text-white">Я</h2>
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label className="block text-xs text-slate-400">Вік</label>
              <input
                type="number"
                min={10}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-0.5 w-full rounded-lg bg-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400">Стать</label>
              <div className="mt-0.5 flex gap-1">
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    gender === "female" ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  Ж
                </button>
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    gender === "male" ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  М
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400">Зріст {hNum} см</label>
            <input
              type="range"
              min={100}
              max={220}
              step={1}
              value={hNum}
              onChange={(e) => setHeightCm(e.target.value)}
              className="mt-0.5 w-full accent-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400">Вага {wNum} кг</label>
            <input
              type="range"
              min={30}
              max={200}
              step={0.5}
              value={wNum}
              onChange={(e) => setWeightKg(e.target.value)}
              className="mt-0.5 w-full accent-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400">Рівень активності</label>
            <select
              value={activityLevel}
              onChange={(e) => setActivityLevel(e.target.value)}
              className="mt-0.5 w-full rounded-lg bg-slate-700 px-3 py-2 text-sm text-white"
            >
              <option value="">— Обери —</option>
              {ACTIVITY_LEVELS.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.label}
                </option>
              ))}
            </select>
            {activityLevel && (
              <p className="mt-1 text-xs text-slate-500">
                {ACTIVITY_LEVELS.find((l) => l.id === activityLevel)?.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Колонка 2: Тіло та заміри + результати */}
      <section className="flex min-h-0 flex-col rounded-xl bg-slate-800 p-4">
        <h2 className="mb-4 text-base font-semibold text-white">Тіло та заміри</h2>
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-600 bg-slate-700/50 p-2">
            <label className="block text-xs font-medium text-slate-300">Жир: як визначити?</label>
            <div className="mt-1 flex gap-1">
              <button
                type="button"
                onClick={() => setBodyFatSource("manual")}
                className={`flex-1 rounded px-2 py-1.5 text-xs font-medium transition ${
                  bodyFatSource === "manual" ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Вручну %
              </button>
              <button
                type="button"
                onClick={() => setBodyFatSource("measurements")}
                className={`flex-1 rounded px-2 py-1.5 text-xs font-medium transition ${
                  bodyFatSource === "measurements" ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Заміри
              </button>
            </div>
            {bodyFatSource === "manual" && (
              <div className="mt-2">
                <label className="block text-xs text-slate-500">% жиру</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={bodyFatPercent}
                  onChange={(e) => setBodyFatPercent(e.target.value)}
                  placeholder="20"
                  className="mt-0.5 w-full rounded bg-slate-700 px-2 py-1 text-sm text-white placeholder:text-slate-500"
                />
              </div>
            )}
            {bodyFatSource === "measurements" && (
              <>
                <p className="mt-1 text-xs text-slate-500">US Navy · шия, талія, стегна</p>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  <div>
                    <label className="block text-xs text-slate-500">Шия</label>
                    <input
                      type="number"
                      min={20}
                      max={60}
                      step={0.5}
                      value={neckCm}
                      onChange={(e) => setNeckCm(e.target.value)}
                      className="w-full rounded bg-slate-700 px-2 py-1 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500">Талія</label>
                    <input
                      type="number"
                      min={50}
                      max={200}
                      step={0.5}
                      value={waistCm}
                      onChange={(e) => setWaistCm(e.target.value)}
                      className="w-full rounded bg-slate-700 px-2 py-1 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500">Стегна</label>
                    <input
                      type="number"
                      min={50}
                      max={200}
                      step={0.5}
                      value={hipCm}
                      onChange={(e) => setHipCm(e.target.value)}
                      className="w-full rounded bg-slate-700 px-2 py-1 text-sm text-white"
                    />
                  </div>
                </div>
                {bodyFatSource === "measurements" && gender && neckCm && waistCm && (gender === "female" ? hipCm : true) && (
                  <p className="mt-1 text-xs text-emerald-400">
                    ≈ {bodyFatFromMeasurements(parseFloat(neckCm), parseFloat(waistCm), parseFloat(hipCm || waistCm), hNum, gender as "male" | "female")}% жиру
                  </p>
                )}
              </>
            )}
          </div>

          {/* Результати (BMR, BMI, WHR) */}
          <div className="border-t border-slate-600 pt-3 space-y-3">
            {profile?.bmr != null && (
              <div>
                <details className="text-xs">
                  <summary className="cursor-pointer text-slate-400 hover:text-emerald-400">BMR</summary>
                  <p className="mt-0.5 rounded bg-slate-700 p-1.5 text-slate-500">Базальний обмін, Mifflin-St Jeor</p>
                </details>
                <p className="font-semibold text-white">{Math.round(profile.bmr)} ккал</p>
                <p className="text-xs text-slate-500">= {kcalToKj(profile.bmr).toLocaleString("uk-UA")} кДж</p>
              </div>
            )}
            {bmi != null && bmiCategory && (
              <div>
                <details className="text-xs">
                  <summary className="cursor-pointer text-slate-400 hover:text-emerald-400">BMI</summary>
                  <p className="mt-0.5 rounded bg-slate-700 p-1.5 text-slate-500">Вага/зріст²</p>
                </details>
                <p className="font-semibold text-white">{bmi}</p>
                <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-slate-700">
                  {[{ id: "underweight", w: 18.5 }, { id: "normal", w: 6.5 }, { id: "overweight", w: 5 }, { id: "obesity1", w: 5 }, { id: "obesity2", w: 5 }, { id: "obesity3", w: 60 }].map(({ id, w }) => {
                    const cat = BMI_CATEGORIES.find((c) => c.id === id)!;
                    const isActive = bmi >= cat.min && (cat.max === 100 ? bmi <= 100 : bmi <= cat.max);
                    return <div key={id} className="h-full" style={{ width: `${w}%`, backgroundColor: isActive ? "#eab308" : "#475569" }} title={cat.label} />;
                  })}
                </div>
                <p className="text-xs text-slate-400">{bmiCategory.label}</p>
              </div>
            )}
            {whr != null ? (
              <div>
                <details className="text-xs">
                  <summary className="cursor-pointer text-slate-400 hover:text-emerald-400">WHR</summary>
                  <p className="mt-0.5 rounded bg-slate-700 p-1.5 text-slate-500">Талія/стегна</p>
                </details>
                <p className="font-semibold text-white">{whr} {whrHealthy !== null && (whrHealthy ? "✓" : "↑")}</p>
              </div>
            ) : profile != null && (
              <p className="text-xs text-slate-500">WHR: заповни талію та стегна вище</p>
            )}
            {!profile?.bmr && !bmi && !whr && profile != null && (
              <p className="text-xs text-slate-500">Збережи дані — зʼявляться BMR, BMI, WHR</p>
            )}
          </div>
        </div>
      </section>

      {/* Колонка 3: Ціль + норма + макроси */}
      <section className="flex min-h-0 flex-col rounded-xl bg-slate-800 p-4">
        <h2 className="mb-4 text-base font-semibold text-white">Ціль і норма</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400">Ціль</label>
            <div className="mt-0.5 flex flex-wrap gap-1">
              {[
                { value: "lose", label: "Схуднути" },
                { value: "gain", label: "Набір" },
                { value: "maintain", label: "Форма" },
              ].map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGoal(g.value)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    goal === g.value ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
          {(goal === "lose" || goal === "gain") && (
            <div className="rounded-lg border border-slate-600 bg-slate-700/30 p-2">
              <label className="block text-xs font-medium text-slate-300">Темп на тиждень</label>
              <div className="mt-1 flex flex-wrap gap-1">
                {WEEKLY_PACE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWeeklyChangePct(opt.pct)}
                    className={`rounded px-2 py-1 text-xs font-medium transition ${
                      weeklyChangePct === opt.pct ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-emerald-400">
                ≈ {goal === "lose" ? "−" : "+"}{Math.abs(getMonthlyWeightChangeKg(wNum, weeklyChangePct, goal)).toFixed(1)} кг/міс
              </p>
            </div>
          )}
          <div>
            <label className="block text-xs text-slate-400">Цільова вага {tNum} кг</label>
            <input
              type="range"
              min={30}
              max={200}
              step={0.5}
              value={tNum}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              className="mt-0.5 w-full accent-emerald-500"
            />
          </div>

          <div className="border-t border-slate-600 pt-3">
            <ProfileResults profile={profile} activityLabel={activityLabel} />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {saving ? "Збереження..." : "Зберегти"}
          </button>
          {message === "ok" && <p className="text-center text-sm text-emerald-400">Збережено</p>}
          {message === "err" && (
            <p className="text-center text-sm text-red-400" title={errorText ?? undefined}>
              {errorText ?? "Помилка"}
            </p>
          )}
        </div>
      </section>
    </form>
  );
}
