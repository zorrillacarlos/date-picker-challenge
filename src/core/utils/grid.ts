import type { CalendarDay } from "../types";
import { isSameDay, toIsoDate, today } from "./date";

const TOTAL_CELLS = 42;

export const buildMonthGrid = (
  year: number,
  month: number,
  selectedDate: Temporal.PlainDate | null,
  weekStartsOn: 0 | 1,
): CalendarDay[] => {
  const todayDate = today();
  const firstOfMonth = Temporal.PlainDate.from({ year, month, day: 1 });
  const weekStartDay = weekStartsOn === 0 ? 7 : 1;
  const leadingCount = (firstOfMonth.dayOfWeek - weekStartDay + 7) % 7;
  const startDate = firstOfMonth.subtract({ days: leadingCount });

  return Array.from({ length: TOTAL_CELLS }, (_, index) => {
    const date = startDate.add({ days: index });

    return {
      date,
      dayOfMonth: date.day,
      isCurrentMonth: date.month === month && date.year === year,
      isToday: isSameDay(date, todayDate),
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
      iso: toIsoDate(date),
    };
  });
};
