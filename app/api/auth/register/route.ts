import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = schema.parse(body);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Користувач з таким email вже існує" }, { status: 400 });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed },
    });
    return NextResponse.json({ id: user.id, email: user.email });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Невірні дані" }, { status: 400 });
    }
    return NextResponse.json({ error: "Помилка сервера" }, { status: 500 });
  }
}
