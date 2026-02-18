"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export type WeightChartPoint = { date: string; weight: number };

export function WeightChart({
  data,
  compact,
}: {
  data: WeightChartPoint[];
  compact?: boolean;
}) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-slate-400">
        {compact ? "Немає даних за 7 днів" : "Немає даних. Додайте вагу на сторінці Прогрес."}
      </p>
    );
  }

  return (
    <div className={`w-full ${compact ? "h-28" : "h-64"}`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} domain={["auto", "auto"]} />
          <Tooltip
            contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155" }}
            labelFormatter={(v) => v}
            formatter={(value: number) => [`${value} кг`, "Вага"]}
          />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="#22c55e"
            strokeWidth={2}
            dot={{ fill: "#22c55e" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
