"use client";

import { useState } from "react";
import {
  format,
  isSameDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
} from "date-fns";
import { uk } from "date-fns/locale";

export type CalendarView = "week" | "month";

export type WorkoutDayInfo = { id?: string; completed: boolean };

type DayInfo = {
  date: Date;
  dateStr: string;
  workout: WorkoutDayInfo | null;
  isToday: boolean;
  isCurrentMonth: boolean;
  isSelected: boolean;
};

export function DashboardCalendar({
  initialView,
  initialFocus,
  workoutByDate,
  today,
  selectedDateStr,
  onDayClick,
}: {
  initialView: CalendarView;
  initialFocus: Date;
  workoutByDate: Record<string, WorkoutDayInfo>;
  today: Date;
  selectedDateStr: string;
  onDayClick: (dateStr: string) => void;
}) {
  const [view, setView] = useState<CalendarView>(initialView);
  const [focus, setFocus] = useState(initialFocus);

  const currentMonth = focus;
  const interval =
    view === "week"
      ? {
          start: startOfWeek(currentMonth, { weekStartsOn: 1 }),
          end: endOfWeek(currentMonth, { weekStartsOn: 1 }),
        }
      : { start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) };

  const days = eachDayOfInterval(interval);
  const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];

  const startPad = view === "month" ? (interval.start.getDay() + 6) % 7 : 0;
  const paddedDays: (DayInfo | null)[] =
    view === "month"
      ? [...Array(startPad).fill(null), ...days.map((d) => toDayInfo(d))]
      : days.map((d) => toDayInfo(d));

  function toDayInfo(date: Date): DayInfo {
    const dateStr = format(date, "yyyy-MM-dd");
    return {
      date,
      dateStr,
      workout: workoutByDate[dateStr] ?? null,
      isToday: isSameDay(date, today),
      isCurrentMonth: view === "week" || isSameMonth(date, currentMonth),
      isSelected: dateStr === selectedDateStr,
    };
  }

  const goPrev = () =>
    setFocus(view === "week" ? subWeeks(focus, 1) : subMonths(focus, 1));
  const goNext = () =>
    setFocus(view === "week" ? addWeeks(focus, 1) : addMonths(focus, 1));
  const goToday = () => {
    setFocus(today);
    onDayClick(format(today, "yyyy-MM-dd"));
  };

  return (
    <div className="rounded-xl bg-slate-800 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-slate-400">Календар</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="rounded-lg bg-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-600"
            aria-label="Назад"
          >
            ←
          </button>
          <button
            type="button"
            onClick={goToday}
            className="rounded-lg bg-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-600"
          >
            Сьогодні
          </button>
          <button
            type="button"
            onClick={goNext}
            className="rounded-lg bg-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-600"
            aria-label="Вперед"
          >
            →
          </button>
          <span className="ml-1 text-sm font-medium text-white">
            {view === "week"
              ? `Тиждень ${format(interval.start, "d")}–${format(interval.end, "d MMM", { locale: uk })}`
              : format(currentMonth, "LLLL yyyy", { locale: uk })}
          </span>
        </div>
      </div>
      <div className="mb-2 flex gap-2">
        <button
          type="button"
          onClick={() => setView("week")}
          className={`rounded-lg px-3 py-1.5 text-sm ${view === "week" ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-400 hover:bg-slate-600"}`}
        >
          Тиждень
        </button>
        <button
          type="button"
          onClick={() => setView("month")}
          className={`rounded-lg px-3 py-1.5 text-sm ${view === "month" ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-400 hover:bg-slate-600"}`}
        >
          Місяць
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
        {weekDays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {paddedDays.map((cell, i) => {
          if (!cell) {
            return <div key={`pad-${i}`} className="aspect-square" />;
          }
          const { dateStr, workout, isToday, isCurrentMonth, isSelected } = cell;
          const hasWorkout = !!workout;
          const isCompleted = workout?.completed ?? false;
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onDayClick(dateStr)}
              className={`
                aspect-square flex flex-col items-center justify-center rounded-lg text-sm transition
                ${!isCurrentMonth ? "text-slate-600" : "text-slate-200"}
                ${hasWorkout ? "ring-2 ring-emerald-500/80 bg-emerald-950/40" : "bg-slate-700/50"}
                hover:bg-slate-700
                ${isSelected ? "ring-2 ring-emerald-400 bg-emerald-600/40" : ""}
                ${isToday && !isSelected && !hasWorkout ? "ring-2 ring-emerald-500/50" : ""}
              `}
            >
              <span className="font-medium">{format(cell.date, "d")}</span>
              {hasWorkout && (
                isCompleted ? (
                  <span className="mt-0.5 text-emerald-400" title="Виконано">✓</span>
                ) : (
                  <span
                    className="mt-0.5 h-1.5 w-1.5 rounded-full bg-amber-400"
                    title="Заплановано"
                  />
                )
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
