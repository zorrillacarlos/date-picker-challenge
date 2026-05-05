export const today = (): Temporal.PlainDate => Temporal.Now.plainDateISO();

export const isSameDay = (
  a: Temporal.PlainDate,
  b: Temporal.PlainDate,
): boolean => a.equals(b);

export const daysInMonth = (year: number, month: number): number =>
  Temporal.PlainYearMonth.from({ year, month }).daysInMonth;

export const toIsoDate = (date: Temporal.PlainDate): string => date.toString();

export const formatMonthLabel = (
  year: number,
  month: number,
  locale: string,
): string =>
  Temporal.PlainDate.from({ year, month, day: 1 }).toLocaleString(locale, {
    month: "long",
    year: "numeric",
  });

export const getWeekdayLabels = (
  locale: string,
  weekStartsOn: 0 | 1,
): string[] => {
  const referenceSunday = Temporal.PlainDate.from("2024-01-07");

  return Array.from({ length: 7 }, (_, offset) =>
    referenceSunday
      .add({ days: offset + weekStartsOn })
      .toLocaleString(locale, { weekday: "short" }),
  );
};

export const formatDisplayDate = (
  date: Temporal.PlainDate,
  locale: string,
): string =>
  date.toLocaleString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
