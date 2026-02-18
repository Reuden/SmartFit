"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { getMacronutrients } from "@/lib/calculations";

const COLORS = ["#3b82f6", "#ef4444", "#eab308", "#22c55e"]; // білки, вуглеводи, жири, волокна

export function MacroDonut({
  calories,
  goal,
  weightKg,
  gender,
  bodyFatPercent,
}: {
  calories: number;
  goal: "lose" | "gain" | "maintain";
  weightKg: number;
  gender?: "male" | "female" | null;
  bodyFatPercent?: number | null;
}) {
  const macros = getMacronutrients(calories, goal, weightKg, gender ?? undefined, bodyFatPercent ?? undefined);
  const data = [
    { name: "Білки", value: macros.proteinPct, g: macros.protein, color: COLORS[0] },
    { name: "Вуглеводи", value: macros.carbsPct, g: macros.carbs, color: COLORS[1] },
    { name: "Жири", value: macros.fatPct, g: macros.fat, color: COLORS[2] },
  ].filter((d) => d.value > 0);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
      <div className="mx-auto h-36 w-36 shrink-0 sm:mx-0" style={{ minWidth: "9rem" }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="75%"
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="min-w-0 shrink space-y-2 text-sm text-slate-300">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
          <span>Білки: {macros.protein} г ({macros.proteinPct}%)</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
          <span>Вуглеводи: {macros.carbs} г ({macros.carbsPct}%)</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-yellow-500" />
          <span>Жири: {macros.fat} г ({macros.fatPct}%)</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />
          <span>Волокна: {macros.fiber} г</span>
        </li>
      </ul>
    </div>
  );
}
