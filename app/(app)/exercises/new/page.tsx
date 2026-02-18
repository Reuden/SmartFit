import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { ExerciseForm } from "@/components/ExerciseForm";

export default async function NewExercisePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/exercises"
          className="text-sm text-slate-400 hover:text-white hover:underline"
        >
          ← Вправи
        </Link>
        <h1 className="mt-1 text-xl font-bold text-white">Додати свою вправу</h1>
      </div>
      <ExerciseForm />
    </div>
  );
}
