"use client";

import { useState } from "react";
import { DashboardCalendar } from "./DashboardCalendar";
import { DayDetails, type WorkoutForDay } from "./DayDetails";
import type { WorkoutDayInfo } from "./DashboardCalendar";
import type { ProgramDayTemplate } from "./DayDetails";

export function DashboardClient({
  todayStr,
  initialFocus,
  workoutByDate,
  workouts,
  programByDayOfWeek,
}: {
  todayStr: string;
  initialFocus: Date;
  workoutByDate: Record<string, WorkoutDayInfo>;
  workouts: WorkoutForDay[];
  programByDayOfWeek: Record<number, ProgramDayTemplate>;
}) {
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  return (
    <>
      <DashboardCalendar
        initialView="week"
        initialFocus={initialFocus}
        workoutByDate={workoutByDate}
        today={initialFocus}
        selectedDateStr={selectedDateStr}
        onDayClick={setSelectedDateStr}
      />
      <DayDetails
        selectedDateStr={selectedDateStr}
        workouts={workouts}
        programByDayOfWeek={programByDayOfWeek}
      />
    </>
  );
}
