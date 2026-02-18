import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaultExercises = [
  { name: "Жим лежачи", muscleGroup: "chest", type: "strength" },
  { name: "Присідання", muscleGroup: "legs", type: "strength" },
  { name: "Станова тяга", muscleGroup: "back", type: "strength" },
  { name: "Підтягування", muscleGroup: "back", type: "strength" },
  { name: "Жим стоячи", muscleGroup: "shoulders", type: "strength" },
  { name: "Розведення гантелей", muscleGroup: "chest", type: "strength" },
  { name: "Тяга до пояса", muscleGroup: "back", type: "strength" },
  { name: "Біцепс з гантелями", muscleGroup: "arms", type: "strength" },
  { name: "Трицепс на блокі", muscleGroup: "arms", type: "strength" },
  { name: "Випади", muscleGroup: "legs", type: "strength" },
  { name: "Прес", muscleGroup: "core", type: "strength" },
  { name: "Планка", muscleGroup: "core", type: "strength" },
  { name: "Біг на доріжці", muscleGroup: "cardio", type: "cardio" },
  { name: "Велосипед", muscleGroup: "cardio", type: "cardio" },
];

async function main() {
  await prisma.exercise.deleteMany({ where: { userId: null } });
  await prisma.exercise.createMany({
    data: defaultExercises.map((ex) => ({ ...ex, isCustom: false })),
  });
  console.log("Seed done.");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
