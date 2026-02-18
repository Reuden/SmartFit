import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProfileForm } from "@/components/ProfileForm";
import { prisma } from "@/lib/prisma";
import { LogoutButton } from "@/components/LogoutButton";
import {
  ACTIVITY_LEVELS,
  calculateBMI,
  getBMICategory,
  calculateWHR,
  isWHRHealthy,
} from "@/lib/calculations";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  const bmi =
    profile?.weightKg != null && profile?.heightCm != null
      ? calculateBMI(profile.weightKg, profile.heightCm)
      : null;
  const bmiCategory = bmi != null ? getBMICategory(bmi) : null;
  const whr =
    profile?.waistCm != null && profile?.hipCm != null && profile.waistCm > 0 && profile.hipCm > 0
      ? calculateWHR(profile.waistCm, profile.hipCm)
      : null;
  const whrHealthy =
    whr != null && (profile?.gender === "male" || profile?.gender === "female")
      ? isWHRHealthy(whr, profile.gender as "male" | "female")
      : null;

  return (
    <div className="profile-wide space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Профіль</h1>
        <p className="text-slate-400">
          {session.user.email} · налаштування та ціль
        </p>
      </div>

      <ProfileForm
        initial={profile}
        results={{
          profile,
          bmi,
          bmiCategory,
          whr,
          whrHealthy,
        }}
        activityLabel={
          profile?.activityLevel
            ? ACTIVITY_LEVELS.find((l) => l.id === profile.activityLevel)?.label ?? null
            : null
        }
      />

      <div className="pt-2">
        <LogoutButton />
      </div>
    </div>
  );
}
