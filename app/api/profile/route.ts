import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calculateBMR,
  calculateTDEE,
  getCalorieGoal,
  getActivityMultiplier,
  bodyFatFromMeasurements,
} from "@/lib/calculations";
import { z } from "zod";

const profileSchema = z.object({
  age: z.number().min(10).max(120).optional(),
  heightCm: z.number().min(100).max(250).optional(),
  weightKg: z.number().min(30).max(300).optional(),
  gender: z.enum(["male", "female"]).optional(),
  goal: z.enum(["lose", "gain", "maintain"]).optional(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "heavy", "extreme"]).optional(),
  bodyFatPercent: z.number().min(0).max(100).optional(),
  neckCm: z.number().min(20).max(60).optional(),
  waistCm: z.number().min(50).max(200).optional(),
  hipCm: z.number().min(50).max(200).optional(),
  targetWeightKg: z.number().min(30).max(300).optional(),
  bodyFatSource: z.enum(["manual", "measurements"]).optional(),
  weeklyChangePct: z.number().min(0.2).max(0.8).optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });
  return NextResponse.json(profile ?? null);
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const data = profileSchema.parse(body);
    const bmr =
      data.age != null && data.heightCm != null && data.weightKg != null && data.gender
        ? calculateBMR(data.weightKg, data.heightCm, data.age, data.gender)
        : null;
    const activityMultiplier = getActivityMultiplier(data.activityLevel);
    const tdee = bmr != null ? calculateTDEE(bmr, activityMultiplier) : null;
    const weightForCal = data.weightKg ?? 70;
    const rawPct = data.weeklyChangePct;
    const weeklyChangePct =
      rawPct != null
        ? [0.25, 0.5, 0.75].reduce((prev, curr) =>
            Math.abs(curr - rawPct) < Math.abs(prev - rawPct) ? curr : prev
          )
        : undefined;
    const dailyCalorieGoal =
      tdee != null && data.goal
        ? getCalorieGoal(tdee, data.goal, weightForCal, weeklyChangePct)
        : null;

    let bodyFatPercentValue = data.bodyFatPercent ?? undefined;
    if (data.bodyFatSource === "measurements" && data.gender && data.heightCm) {
      const neck = data.neckCm ?? 0;
      const waist = data.waistCm ?? 0;
      const hip = data.hipCm ?? 0;
      if (
        neck > 0 &&
        waist > 0 &&
        (data.gender === "female" ? hip > 0 : true)
      ) {
        const computed = bodyFatFromMeasurements(
          neck,
          waist,
          hip || waist,
          data.heightCm,
          data.gender as "male" | "female"
        );
        if (Number.isFinite(computed)) bodyFatPercentValue = computed;
      }
    }

    const { bodyFatSource: _omit, ...profileData } = data;
    const payload = {
      ...profileData,
      weeklyChangePct: weeklyChangePct ?? profileData.weeklyChangePct ?? undefined,
      bodyFatPercent: bodyFatPercentValue,
      bmr: bmr ?? undefined,
      tdee: tdee ?? undefined,
      dailyCalorieGoal: dailyCalorieGoal ?? undefined,
    };

    const profile = await prisma.profile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        ...payload,
      },
      update: payload,
    });
    return NextResponse.json(profile);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Валідація", details: e.errors }, { status: 400 });
    }
    const message = e instanceof Error ? e.message : "Помилка";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
