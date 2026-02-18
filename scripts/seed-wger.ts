/**
 * Завантажує вправи з wger.de API (https://wger.de/en/software/api)
 * та записує їх у локальну БД як глобальні вправи (userId: null).
 *
 * Запуск: npm run db:seed-wger
 */

import { prisma } from "../lib/prisma";

const WGER_BASE = "https://wger.de/api/v2";

// Пріоритет мов: українська (15), англійська (2), потім будь-яка
const PREFERRED_LANGUAGE_IDS = [15, 2];

const CATEGORY_TO_GROUP: Record<number, string> = {
  8: "arms",
  9: "legs",
  10: "core",
  11: "chest",
  12: "back",
  13: "shoulders",
  14: "legs",
  15: "cardio",
};

type WgerTranslation = {
  name: string;
  description?: string;
  language: number;
  aliases?: string[];
};

type WgerMuscle = { id: number; name: string; name_en?: string };

type WgerExerciseInfo = {
  id: number;
  category: { id: number; name: string };
  translations: WgerTranslation[];
  muscles?: WgerMuscle[];
  muscles_secondary?: WgerMuscle[];
  equipment?: Array<{ id: number; name: string }>;
  images?: Array<{ image: string; is_main?: boolean }>;
  variations?: number | null;
};

type WgerPage = {
  count: number;
  next: string | null;
  previous: string | null;
  results: WgerExerciseInfo[];
};

async function fetchAllExercises(): Promise<WgerExerciseInfo[]> {
  const out: WgerExerciseInfo[] = [];
  let url: string | null = `${WGER_BASE}/exerciseinfo/?limit=100&format=json`;

  while (url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`wger: ${res.status} ${res.statusText}`);
    const data = (await res.json()) as WgerPage;
    out.push(...data.results);
    url = data.next;
    if (data.results.length > 0) {
      process.stdout.write(`\rЗавантажено ${out.length} / ${data.count}`);
    }
  }
  console.log("");
  return out;
}

function fullUrl(img: string): string {
  if (!img) return "";
  return img.startsWith("http") ? img : `https://wger.de${img}`;
}

function pickTranslation(
  translations: WgerTranslation[] | undefined
): WgerTranslation | undefined {
  if (!translations?.length) return undefined;
  for (const langId of PREFERRED_LANGUAGE_IDS) {
    const t = translations.find((x) => x.language === langId);
    if (t) return t;
  }
  return translations[0];
}

function mapToOurExercise(ex: WgerExerciseInfo): {
  wgerId: number;
  name: string;
  muscleGroup: string;
  type: string;
  imageUrl: string | null;
  imageUrls: string | null;
  equipment: string | null;
  description: string | null;
  muscles: string | null;
  musclesSecondary: string | null;
  variationCount: number | null;
  aliases: string | null;
} | null {
  const group = CATEGORY_TO_GROUP[ex.category?.id];
  if (!group) return null;

  const t = pickTranslation(ex.translations);
  const name = t?.name?.trim() || `Exercise ${ex.id}`;

  const type = group === "cardio" ? "cardio" : "strength";

  const images = ex.images ?? [];
  const mainImg = images.find((i) => i.is_main) ?? images[0];
  const imageUrl = mainImg ? fullUrl(mainImg.image) : null;
  const imageUrls =
    images.length > 0
      ? JSON.stringify(images.map((i) => fullUrl(i.image)))
      : null;

  const equipment =
    ex.equipment?.length && ex.equipment.length > 0
      ? ex.equipment.map((e) => e.name).join(", ")
      : null;

  const description = t?.description?.trim() || null;

  const muscles =
    ex.muscles?.length && ex.muscles.length > 0
      ? JSON.stringify(ex.muscles.map((m) => m.name_en || m.name))
      : null;
  const musclesSecondary =
    ex.muscles_secondary?.length && ex.muscles_secondary.length > 0
      ? JSON.stringify(ex.muscles_secondary.map((m) => m.name_en || m.name))
      : null;

  const variationCount =
    ex.variations != null && typeof ex.variations === "number"
      ? ex.variations
      : null;

  const aliasSet = new Set<string>();
  ex.translations?.forEach((tr) => {
    if (typeof tr.name === "string" && tr.name.trim() && tr.name.trim() !== name)
      aliasSet.add(tr.name.trim());
    tr.aliases?.forEach((a) => {
      const s = typeof a === "string" ? a.trim() : String(a ?? "").trim();
      if (s) aliasSet.add(s);
    });
  });
  const aliases =
    aliasSet.size > 0 ? JSON.stringify(Array.from(aliasSet)) : null;

  return {
    wgerId: ex.id,
    name,
    muscleGroup: group,
    type,
    imageUrl,
    imageUrls,
    equipment,
    description,
    muscles,
    musclesSecondary,
    variationCount,
    aliases,
  };
}

async function main() {
  console.log("Завантаження вправ з wger.de ...");
  const all = await fetchAllExercises();

  const mapped = all
    .map(mapToOurExercise)
    .filter((x): x is NonNullable<typeof x> => x != null);

  const seen = new Set<string>();
  const unique: typeof mapped = [];
  for (const ex of mapped) {
    const key = `${ex.name.toLowerCase()}|${ex.muscleGroup}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(ex);
  }

  console.log(
    `Імпорт ${unique.length} унікальних вправ (з ${all.length} від wger).`
  );

  await prisma.exercise.deleteMany({ where: { userId: null } });

  const chunkSize = 100;
  for (let i = 0; i < unique.length; i += chunkSize) {
    const chunk = unique.slice(i, i + chunkSize);
    await prisma.exercise.createMany({
      data: chunk.map((ex) => ({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        type: ex.type,
        isCustom: false,
        userId: null,
        wgerId: ex.wgerId,
        imageUrl: ex.imageUrl ?? undefined,
        imageUrls: ex.imageUrls ?? undefined,
        equipment: ex.equipment ?? undefined,
        description: ex.description ?? undefined,
        muscles: ex.muscles ?? undefined,
        musclesSecondary: ex.musclesSecondary ?? undefined,
        variationCount: ex.variationCount ?? undefined,
        aliases: ex.aliases ?? undefined,
      })),
    });
    process.stdout.write(
      `\rЗбережено ${Math.min(i + chunkSize, unique.length)} / ${unique.length}`
    );
  }
  console.log("\nГотово.");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
