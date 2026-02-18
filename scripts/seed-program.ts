/**
 * Створює одну програму тренувань (Пн, Ср, Пт) з вправ з бази.
 * Після цього календар показує ці дні на всі тижні; тренування створюються з програми по кліку "Почати тренування".
 *
 * Запуск: npm run db:seed-program
 * Перед цим: db:seed-wger, користувач має існувати.
 */

import { prisma } from "../lib/prisma";

const WORKOUT_1 = {
  dayOfWeek: 1,
  name: "Спина + біцепс",
  possibleNames: [
    ["barbell row", "bent over row", "тяга штанги", "тяга в нахилі", "cable row", "seated row"],
    ["pull-up", "pull up", "підтягування", "lat pulldown", "тяга верхнього блоку"],
    ["straight-arm pulldown", "straight arm", "тяга прямими руками"],
    ["barbell curl", "підйом штанги на біцепс", "bicep curl"],
    ["hammer curl", "молотки", "молот"],
  ],
  targetSets: 3,
  targetReps: "8-10",
};

const WORKOUT_2 = {
  dayOfWeek: 3,
  name: "Ноги + плечі",
  possibleNames: [
    ["barbell squat", "squat", "присідання", "back squat"],
    ["leg press", "жим ногами"],
    ["leg curl", "згинання ніг"],
    ["smith", "жим вгору", "overhead press", "shoulder press", "жим стоячи"],
    ["lateral raise", "махи", "розведення у сторони", "dumbbell lateral"],
    ["bent-over lateral", "reverse fly", "розведення в нахилі", "rear delt", "задні дельти"],
  ],
  targetSets: 3,
  targetReps: "8-10",
};

const WORKOUT_3 = {
  dayOfWeek: 5,
  name: "Груди + трицепс",
  possibleNames: [
    ["bench press", "жим лежачи", "barbell bench"],
    ["incline fly", "dumbbell incline fly", "розведення гантелей на нахилі"],
    ["cable crossover", "кросовер", "зведення на блоках"],
    ["close-grip bench", "вузьким хватом", "close grip press"],
    ["triceps pushdown", "розгинання рук на блокі", "triceps extension", "pushdown"],
  ],
  targetSets: 3,
  targetReps: "8-10",
};

function normalize(s: string): string {
  return s.toLowerCase().trim();
}

function matchExercise(name: string, possibleNames: string[]): boolean {
  const n = normalize(name);
  return possibleNames.some((p) => n.includes(normalize(p)));
}

async function findExerciseId(
  all: { id: string; name: string }[],
  possibleNames: string[]
): Promise<string | null> {
  const ex = all.find((e) => matchExercise(e.name, possibleNames));
  return ex?.id ?? null;
}

async function main() {
  const user = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!user) {
    console.error("Немає користувача. Зареєструйтесь, потім запустіть скрипт.");
    process.exit(1);
  }

  const exercises = await prisma.exercise.findMany({
    where: { userId: null },
    select: { id: true, name: true },
  });
  if (exercises.length === 0) {
    console.error("База вправ порожня. Запустіть: npm run db:seed-wger");
    process.exit(1);
  }

  const existing = await prisma.program.findUnique({
    where: { userId: user.id },
    include: { days: true },
  });
  if (existing) {
    console.log("Програма вже існує. Видаліть її вручну, якщо потрібно перестворити.");
    return;
  }

  const program = await prisma.program.create({
    data: { userId: user.id },
  });

  for (const [index, config] of [WORKOUT_1, WORKOUT_2, WORKOUT_3].entries()) {
    const exerciseIds: string[] = [];
    for (const names of config.possibleNames) {
      const id = await findExerciseId(exercises, names);
      if (id) exerciseIds.push(id);
    }
    const programDay = await prisma.programDay.create({
      data: {
        programId: program.id,
        dayOfWeek: config.dayOfWeek,
        name: config.name,
        order: index,
      },
    });
    await prisma.programDayExercise.createMany({
      data: exerciseIds.map((exerciseId, order) => ({
        programDayId: programDay.id,
        exerciseId,
        order,
        targetSets: config.targetSets,
        targetReps: config.targetReps,
      })),
    });
    console.log(`День ${config.dayOfWeek}: ${config.name}, вправ: ${exerciseIds.length}`);
  }

  console.log("Програму створено.");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
