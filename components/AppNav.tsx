"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Головна", icon: "🏠" },
  { href: "/workouts", label: "Тренування", icon: "💪" },
  { href: "/exercises", label: "Вправи", icon: "📋" },
  { href: "/progress", label: "Прогрес", icon: "📈" },
  { href: "/profile", label: "Профіль", icon: "👤" },
];

const pathToTitle: Record<string, string> = {
  "/dashboard": "Головна",
  "/workouts": "Тренування",
  "/exercises": "Вправи",
  "/progress": "Прогрес",
  "/profile": "Профіль",
};

function getPageTitle(pathname: string): string {
  if (pathToTitle[pathname]) return pathToTitle[pathname];
  if (pathname.startsWith("/workouts/new")) return "Нове тренування";
  if (pathname.startsWith("/workouts/")) return "Тренування";
  return "SmartFit";
}

export function AppNav() {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-700/80 bg-slate-900/98 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/dashboard"
            className="shrink-0 font-semibold tracking-tight text-white transition hover:text-emerald-400"
          >
            SmartFit
          </Link>
          <span className="hidden text-slate-500 md:inline">/</span>
          <span className="truncate text-sm font-medium text-slate-300 md:text-base">
            {pageTitle}
          </span>
        </div>

        <nav className="flex shrink-0 items-center gap-0.5 md:gap-1" aria-label="Головне меню">
          {links.map(({ href, label, icon }) => {
            const isActive =
              pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition md:px-3.5 ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
                title={label}
              >
                <span className="text-base leading-none" aria-hidden>
                  {icon}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
