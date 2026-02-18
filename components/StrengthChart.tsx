"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type Series = { date: string; value: number }[];
type DataByExercise = Record<string, Series>;

function toChartData(data: DataByExercise): { date: string; [key: string]: string | number }[] {
  const dateSet = new Set<string>();
  Object.values(data).forEach((series) => series.forEach((p) => dateSet.add(p.date)));
  const dates = Array.from(dateSet).sort();
  return dates.map((date) => {
    const point: { date: string; [key: string]: string | number } = { date };
    Object.entries(data).forEach(([name, series]) => {
      const p = series.find((s) => s.date === date);
      point[name] = p ? p.value : 0;
    });
    return point;
  });
}

export function StrengthChart({ data }: { data: DataByExercise }) {
  const exercises = Object.keys(data);
  const [selected, setSelected] = useState<string[]>(exercises.slice(0, 3));

  if (exercises.length === 0) {
    return (
      <p className="text-slate-400 py-8 text-center">
        Немає даних. Заповніть сети в тренуваннях.
      </p>
    );
  }

  const chartData = toChartData(
    Object.fromEntries(selected.map((k) => [k, data[k] ?? []]))
  );
  const colors = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {exercises.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() =>
              setSelected((prev) =>
                prev.includes(ex) ? prev.filter((x) => x !== ex) : [...prev, ex]
              )
            }
            className={`rounded-lg px-3 py-1 text-sm ${
              selected.includes(ex)
                ? "bg-green-600 text-white"
                : "bg-slate-700 text-slate-400"
            }`}
          >
            {ex}
          </button>
        ))}
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155" }}
            />
            <Legend />
            {selected.map((key, i) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                name={key}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
