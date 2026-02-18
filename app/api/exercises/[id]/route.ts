import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const muscleGroups = ["chest", "back", "shoulders", "arms", "legs", "core", "cardio"] as const;

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  muscleGroup: z.enum(muscleGroups).optional(),
  type: z.enum(["strength", "cardio"]).optional(),
  description: z.string().nullable().optional(),
  equipment: z.string().nullable().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.exercise.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Вправу не знайдено або немає прав на редагування" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);
    const exercise = await prisma.exercise.update({
      where: { id },
      data: {
        ...(data.name != null && { name: data.name }),
        ...(data.muscleGroup != null && { muscleGroup: data.muscleGroup }),
        ...(data.type != null && { type: data.type }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.equipment !== undefined && { equipment: data.equipment }),
      },
    });
    return NextResponse.json(exercise);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Помилка" }, { status: 500 });
  }
}
