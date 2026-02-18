/**
 * Список найпопулярніших вправ у потрібному порядку.
 * Ці вправи показуються першими на сторінці «Вправи», решта — далі (по групі й назві).
 * Назви для порівняння в lowerCase — збіг без урахування регістру.
 */
const POPULAR_NAMES_ORDER: string[] = [
  // Базові багатосуглобові
  "bench press",
  "barbell bench press",
  "squat",
  "barbell squat",
  "deadlift",
  "romanian deadlift",
  "overhead press",
  "barbell shoulder press",
  "military press",
  "pull-up",
  "chin-up",
  "bent over row",
  "barbell row",
  "dumbbell row",
  "incline bench press",
  "incline dumbbell press",
  "lat pulldown",
  "leg press",
  "lunges",
  "lunge",
  "dips",
  "push-up",
  "push-ups",
  "liegestütz",
  "bankdrücken",
  "kniebeuge",
  "kreuzheben",
  "klimmzug",
  "rudern",
  // Груди
  "dumbbell bench press",
  "dumbbell flyes",
  "cable fly",
  "cable crossover",
  "pec deck",
  "chest press",
  "incline chest press",
  "push-up",
  "dumbbell pullover",
  "wide-grip pull-up",
  "close-grip bench press",
  "decline bench press",
  // Спина
  "seated cable row",
  "t-bar row",
  "single-arm dumbbell row",
  "bent over dumbbell rows",
  "lat pulldown (wide grip)",
  "straight-arm pulldown",
  "back extension",
  "hyperextension",
  "deadlift",
  "romanian deadlift",
  "stiff-leg deadlift",
  "good morning",
  // Плечі
  "dumbbell shoulder press",
  "arnold press",
  "lateral raise",
  "dumbbell lateral raise",
  "front raise",
  "reverse fly",
  "cable rear delt fly",
  "face pull",
  "shrug",
  "upright row",
  "seated dumbbell press",
  // Руки — біцепс
  "barbell curl",
  "dumbbell curl",
  "hammer curl",
  "preacher curl",
  "concentration curl",
  "cable curl",
  "ez-bar curl",
  "bizeps-curl",
  // Руки — трицепс
  "triceps pushdown",
  "triceps extension",
  "skull crusher",
  "close-grip bench press",
  "triceps dips",
  "overhead triceps extension",
  "french press",
  "trizepsdrücken",
  // Ноги
  "leg extension",
  "leg curl",
  "lying leg curl",
  "seated leg curl",
  "calf raise",
  "standing calf raise",
  "seated calf raise",
  "bulgarian split squat",
  "goblet squat",
  "hack squat",
  "hip thrust",
  "glute bridge",
  "walking lunge",
  "reverse lunge",
  "front squat",
  "leg press",
  "beinpresse",
  "beinbeuger",
  "beinstrecker",
  "wadenheben",
  // Прес і кор
  "crunch",
  "plank",
  "leg raise",
  "hanging leg raise",
  "russian twist",
  "bicycle crunch",
  "side plank",
  "ab wheel",
  "mountain climber",
  "dead bug",
  "bird dog",
  "unterarmstütz",
  "planke",
  // Кардіо / функціональні
  "kettlebell swing",
  "burpee",
  "burpees",
  "jump rope",
  "box jump",
  "elliptical",
  "treadmill",
  "rowing",
  "running",
  "cycling",
  "bear walk",
  "farmer's walk",
];

const popularOrderMap = new Map<string, number>();
POPULAR_NAMES_ORDER.forEach((name, index) => {
  const key = name.trim().toLowerCase();
  if (!popularOrderMap.has(key)) popularOrderMap.set(key, index);
});

/**
 * Повертає порядковий індекс для сортування (менше = вище в списку).
 * Якщо вправи немає в списку популярних — повертає Infinity.
 */
export function getPopularOrder(exerciseName: string): number {
  if (!exerciseName) return Number.POSITIVE_INFINITY;
  const key = exerciseName.trim().toLowerCase();
  return popularOrderMap.get(key) ?? Number.POSITIVE_INFINITY;
}
