/**
 * Створює 3 прикладні тренування (Пн, Ср, Пт) з вправ з бази.
 * Вправи підбираються за назвою (англ/укр); якщо вправи немає — пропускається.
 *
 * Запуск: npm run db:seed-sample-workouts
 * Перед цим потрібно: db:seed-wger та наявність користувача (реєстрація в додатку).
 */

import { prisma } from "../lib/prisma";
import {
  startOfWeek,
  addDays,
  format,
  setHours,
  setMinutes,
  setSeconds,
} from "date-fns";

// Кожен елемент — маса можливих назв (підстрока); береться перша вправа з бази, що підходить.
const WORKOUT_1_EXERCISES = [
  ["barbell row", "bent over row", "тяга штанги", "тяга в нахилі", "cable row", "seated row"],
  ["pull-up", "pull up", "підтягування", "lat pulldown", "тяга верхнього блоку"],
  ["straight-arm pulldown", "straight arm", "тяга прямими руками"],
  ["barbell curl", "підйом штанги на біцепс", "bicep curl"],
  ["hammer curl", "молотки", "молот"],
];

const WORKOUT_2_EXERCISES = [
  ["barbell squat", "squat", "присідання", "back squat"],
  ["leg press", "жим ногами"],
  ["leg curl", "згинання ніг"],
  ["smith", "жим вгору", "overhead press", "shoulder press", "жим стоячи"],
  ["lateral raise", "махи", "розведення у сторони", "dumbbell lateral"],
  ["bent-over lateral", "reverse fly", "розведення в нахилі", "rear delt", "задні дельти"],
];

const WORKOUT_3_EXERCISES = [
  ["bench press", "жим лежачи", "barbell bench"],
  ["incline fly", "dumbbell incline fly", "розведення гантелей на нахилі"],
  ["cable crossover", "кросовер", "зведення на блоках"],
  ["close-grip bench", "вузьким хватом", "close grip press"],
  ["triceps pushdown", "розгинання рук на блокі", "triceps extension", "pushdown"],
];

function normalize(s: string): string {
  return s.toLowerCase().trim();
}

function matchExercise(name: string, possibleNames: string[]): boolean {
  const n = normalize(name);
  return possibleNames.some((p) => n.includes(normalize(p)));
}

async function findExerciseId(
  allExercises: { id: string; name: string }[],
  possibleNames: string[]
): Promise<string | null> {
  const ex = allExercises.find((e) => matchExercise(e.name, possibleNames));
  return ex?.id ?? null;
}

async function main() {
  const user = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!user) {
    console.error("Немає користувача. Зареєструйтесь у додатку, потім запустіть скрипт знову.");
    process.exit(1);
  }

  const globalExercises = await prisma.exercise.findMany({
    where: { userId: null },
    select: { id: true, name: true },
  });

  if (globalExercises.length === 0) {
    console.error("База вправ порожня. Запустіть: npm run db:seed-wger");
    process.exit(1);
  }

  // Понеділок, середа, п’ятниця поточного тижня (тиждень з понеділка)
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const monday = setSeconds(setMinutes(setHours(addDays(weekStart, 0), 10), 0), 0);
  const wednesday = setSeconds(setMinutes(setHours(addDays(weekStart, 2), 10), 0), 0);
  const friday = setSeconds(setMinutes(setHours(addDays(weekStart, 4), 10), 0), 0);

  const configs: { date: Date; name: string; possibleNamesList: string[][] }[] = [
    { date: monday, name: "Тренування 1. Спина + біцепс", possibleNamesList: WORKOUT_1_EXERCISES },
    { date: wednesday, name: "Тренування 2. Ноги + плечі", possibleNamesList: WORKOUT_2_EXERCISES },
    { date: friday, name: "Тренування 3. Груди + трицепс", possibleNamesList: WORKOUT_3_EXERCISES },
  ];

  for (const { date, name, possibleNamesList } of configs) {
    const exerciseIds: string[] = [];
    for (const possibleNames of possibleNamesList) {
      const id = await findExerciseId(globalExercises, possibleNames);
      if (id) exerciseIds.push(id);
      else
        console.warn(
          `Вправу не знайдено для: ${possibleNames.slice(0, 2).join(" / ")}`
        );
    }

    if (exerciseIds.length === 0) {
      console.warn(`Пропуск тренування "${name}" — жодної вправи не знайдено.`);
      continue;
    }

    const existing = await prisma.workout.findFirst({
      where: { userId: user.id, date },
    });
    if (existing) {
      console.log(`Тренування вже існує: ${name} (${format(date, "yyyy-MM-dd")}), пропуск.`);
      continue;
    }

    const workout = await prisma.workout.create({
      data: {
        userId: user.id,
        name,
        date,
      },
    });

    await prisma.workoutExercise.createMany({
      data: exerciseIds.map((exerciseId, order) => ({
        workoutId: workout.id,
        exerciseId,
        order,
      })),
    });

    console.log(`Створено: ${name} (${format(date, "yyyy-MM-dd")}), вправ: ${exerciseIds.length}.`);
  }

  console.log("Готово.");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
