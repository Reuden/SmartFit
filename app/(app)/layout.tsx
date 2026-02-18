import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AppNav } from "@/components/AppNav";

export default async function AppLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav />
      <main className="flex-1 p-4 md:p-6 max-w-4xl mx-auto w-full [&:has(.profile-wide)]:max-w-6xl">
        {children}
      </main>
    </div>
  );
}
