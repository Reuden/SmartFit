/**
 * Рівні фізичної активності (PAL) для розрахунку TDEE.
 * Джерело: Harris-Benedict / Mifflin-St Jeor, стандартні коефіцієнти.
 */
export const ACTIVITY_LEVELS = [
  {
    id: "sedentary",
    multiplier: 1.2,
    label: "Малорухливий спосіб життя",
    description: "Офісна робота, мінімум руху, майже без тренувань. Менше 30 хв активності на день.",
  },
  {
    id: "light",
    multiplier: 1.375,
    label: "Легкі навантаження",
    description: "Легкі вправи або прогулянки 1–3 рази на тиждень. Близько 30–45 хв активності на день.",
  },
  {
    id: "moderate",
    multiplier: 1.55,
    label: "Помірна активність",
    description: "Тренування 3–5 разів на тиждень, регулярний спорт. Близько 1 год руху на день.",
  },
  {
    id: "heavy",
    multiplier: 1.725,
    label: "Висока активність",
    description: "Інтенсивні тренування 6–7 разів на тиждень. 1–2 год активності на день.",
  },
  {
    id: "extreme",
    multiplier: 1.9,
    label: "Дуже висока активність",
    description: "Два тренування на день або важка фізична робота. Понад 2 год на день.",
  },
] as const;

export type ActivityLevelId = (typeof ACTIVITY_LEVELS)[number]["id"];

export function getActivityMultiplier(activityLevelId: string | null | undefined): number {
  const level = ACTIVITY_LEVELS.find((l) => l.id === activityLevelId);
  return level?.multiplier ?? 1.55;
}

/**
 * BMR — Mifflin-St Jeor
 * TDEE = BMR * activity multiplier
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: "male" | "female"
): number {
  if (gender === "male") {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
}

export function calculateTDEE(bmr: number, activityMultiplier?: number): number {
  const mult = activityMultiplier ?? 1.55;
  return Math.round(bmr * mult);
}

/** 1 кг жиру ≈ 7700 ккал (енергетична щільність жирової тканини) */
const KCAL_PER_KG_FAT = 7700;

/**
 * Варіанти темпу зміни ваги: % маси тіла на тиждень.
 * Масштабується під будь-яку вагу (90 кг і 55 кг мають різний дефіцит/профіцит).
 */
export const WEEKLY_PACE_OPTIONS = [
  { id: "slow", pct: 0.25, label: "Повільно", description: "0.25% ваги на тиждень" },
  { id: "moderate", pct: 0.5, label: "Помірно", description: "0.5% ваги на тиждень" },
  { id: "aggressive", pct: 0.75, label: "Агресивно", description: "0.75% ваги на тиждень" },
] as const;

export type WeeklyPaceId = (typeof WEEKLY_PACE_OPTIONS)[number]["id"];

export function getWeeklyPacePct(paceId: string | null | undefined): number {
  const opt = WEEKLY_PACE_OPTIONS.find((o) => o.id === paceId);
  return opt?.pct ?? 0.5;
}

/**
 * Цільові калорії за темпом зміни ваги (% від ваги на тиждень).
 * Обмеження: не більше 25% дефіциту від TDEE, не більше 20% профіциту.
 */
export function getCalorieGoal(
  tdee: number,
  goal: "lose" | "gain" | "maintain",
  weightKg: number,
  weeklyChangePct?: number | null
): number {
  if (goal === "maintain") return Math.round(tdee);

  const pct = weeklyChangePct ?? 0.5;
  const weeklyChangeKg = weightKg * (pct / 100);
  const weeklyKcal = weeklyChangeKg * KCAL_PER_KG_FAT;
  const dailyAdjustment = weeklyKcal / 7;

  if (goal === "lose") {
    let calories = tdee - dailyAdjustment;
    const minCalories = tdee * 0.75;
    calories = Math.max(calories, minCalories);
    return Math.round(calories);
  }

  if (goal === "gain") {
    let calories = tdee + dailyAdjustment;
    const maxCalories = tdee * 1.2;
    calories = Math.min(calories, maxCalories);
    return Math.round(calories);
  }

  return Math.round(tdee);
}

/** Орієнтовна зміна ваги на місяць (4.33 тижні) при обраному темпі */
export function getMonthlyWeightChangeKg(weightKg: number, weeklyChangePct: number, goal: "lose" | "gain" | "maintain"): number {
  if (goal === "maintain") return 0;
  const weeklyKg = weightKg * (weeklyChangePct / 100);
  const sign = goal === "lose" ? -1 : 1;
  return Math.round(weeklyKg * 4.33 * 10) / 10 * sign;
}

/** 1 kcal = 4.184 kJ */
export function kcalToKj(kcal: number): number {
  return Math.round(kcal * 4.184);
}

/** BMI = weight(kg) / height(m)^2. Категорії WHO. */
export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export type BMICategory =
  | "underweight"
  | "normal"
  | "overweight"
  | "obesity1"
  | "obesity2"
  | "obesity3";

export const BMI_CATEGORIES: { id: BMICategory; min: number; max: number; label: string }[] = [
  { id: "underweight", min: 0, max: 18.4, label: "Недостатня вага" },
  { id: "normal", min: 18.5, max: 24.9, label: "Норма" },
  { id: "overweight", min: 25, max: 29.9, label: "Надмірна вага" },
  { id: "obesity1", min: 30, max: 34.9, label: "Ожиріння I" },
  { id: "obesity2", min: 35, max: 39.9, label: "Ожиріння II" },
  { id: "obesity3", min: 40, max: 100, label: "Ожиріння III" },
];

export function getBMICategory(bmi: number): (typeof BMI_CATEGORIES)[number] {
  const cat = BMI_CATEGORIES.find((c) => bmi >= c.min && bmi <= c.max);
  return cat ?? BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
}

/** WHR = waist / hip. Здоровий поріг: жінки ≤0.85, чоловіки ≤0.90 */
export function calculateWHR(waistCm: number, hipCm: number): number {
  return Math.round((waistCm / hipCm) * 100) / 100;
}

/**
 * Відсоток жиру в організмі за методом US Navy (заміри в см).
 * Чоловіки: шия, талія, зріст. Жінки: шия, талія, стегна, зріст.
 */
export function bodyFatFromMeasurements(
  neckCm: number,
  waistCm: number,
  hipCm: number,
  heightCm: number,
  gender: "male" | "female"
): number {
  const log10 = Math.log10;
  let pct: number;
  if (gender === "male") {
    pct = 86.01 * log10(waistCm - neckCm) - 70.041 * log10(heightCm) + 36.76;
  } else {
    pct = 163.205 * log10(waistCm + hipCm - neckCm) - 97.684 * log10(heightCm) - 78.387;
  }
  return Math.round(Math.max(0, Math.min(100, pct)) * 10) / 10;
}

export function isWHRHealthy(whr: number, gender: "male" | "female"): boolean {
  return gender === "female" ? whr <= 0.85 : whr <= 0.9;
}

const roundTo5 = (n: number) => Math.round(n / 5) * 5;

/**
 * Макроси за принципом тренера: білок від ваги (або LBM), жири — мінімум гормональний, вуглеводи — решта калорій.
 * Білок НЕ рахується як % від калорій.
 * @param calories — цільові калорії на день (вже з дефіцитом/профіцитом)
 * @param goal — cut / maintain / bulk
 * @param weightKg — вага користувача (кг)
 * @param gender — для мін. білку жінок (не нижче 1.4 г/кг)
 * @param bodyFatPercent — якщо є: білок рахуємо від безжирової маси (LBM × 2.2)
 */
export type MacroResult = {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
};

export function getMacronutrients(
  calories: number,
  goal: "lose" | "gain" | "maintain",
  weightKg: number,
  gender?: "male" | "female" | null,
  bodyFatPercent?: number | null
): MacroResult {
  const weight = Math.max(30, Math.min(300, weightKg));

  // STEP 2 — Protein (weight-based or LBM-based)
  let proteinG: number;
  const hasBodyFat = bodyFatPercent != null && bodyFatPercent >= 1 && bodyFatPercent < 100;

  if (hasBodyFat) {
    const leanMass = weight * (1 - bodyFatPercent / 100);
    const lbmMultiplier = goal === "lose" ? 2.4 : goal === "gain" ? 1.9 : 2.0;
    proteinG = leanMass * lbmMultiplier;
  } else {
    const proteinPerKg =
      goal === "lose" ? 2.15 : goal === "gain" ? 1.7 : 1.8;
    proteinG = weight * proteinPerKg;
  }

  // High protein mode: при високому % жиру (25–30%) — вищий білок для збереження м'язів
  if (hasBodyFat && bodyFatPercent >= 25 && bodyFatPercent <= 30 && goal === "lose") {
    const leanMass = weight * (1 - bodyFatPercent / 100);
    proteinG = Math.max(proteinG, leanMass * 2.2);
  }

  if (gender === "female") proteinG = Math.max(proteinG, weight * 1.4);
  proteinG = roundTo5(proteinG);

  // STEP 3 — Fat (minimum hormonal norm 0.8–1.0 g/kg, never below 0.6 g/kg)
  const fatPerKg = 0.9;
  let fatG = weight * fatPerKg;
  fatG = Math.max(fatG, weight * 0.6);
  fatG = roundTo5(fatG);
  // STEP 4 — Carbs (remaining calories)
  let remainingCal = calories - (proteinG * 4 + fatG * 9);
  remainingCal = Math.max(0, remainingCal);
  let carbsG = remainingCal / 4;
  carbsG = roundTo5(carbsG);

  const totalFromMacros = proteinG * 4 + fatG * 9 + carbsG * 4;
  const proteinPct = totalFromMacros > 0 ? Math.round((proteinG * 4 / totalFromMacros) * 100) : 0;
  const fatPct = totalFromMacros > 0 ? Math.round((fatG * 9 / totalFromMacros) * 100) : 0;
  const carbsPct = totalFromMacros > 0 ? Math.round((carbsG * 4 / totalFromMacros) * 100) : 0;

  const fiberG = roundTo5(Math.min(35, Math.max(25, carbsG * 0.12)));

  return {
    calories,
    protein: proteinG,
    fat: fatG,
    carbs: carbsG,
    fiber: fiberG,
    proteinPct,
    carbsPct,
    fatPct,
  };
}

/**
 * Rough calories burned per workout (MET-based, ~4 MET for strength training, weight in kg, duration in min)
 * Calories ≈ MET * weightKg * (durationMin / 60)
 */
export function estimateWorkoutCalories(weightKg: number, durationMin: number, met: number = 4): number {
  return Math.round(met * weightKg * (durationMin / 60));
}

/**
 * Volume = sum(weight * reps) for all sets in kg
 */
export function totalVolume(sets: { weightKg: number; reps: number }[]): number {
  return sets.reduce((acc, s) => acc + s.weightKg * s.reps, 0);
}
