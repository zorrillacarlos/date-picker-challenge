import type {
  CalendarView,
  DatePickerEngine,
  DatePickerState,
  EngineOptions,
  Listener,
  Unsubscribe,
} from "./types";
import { formatMonthLabel, getWeekdayLabels } from "./utils/date";
import { buildMonthGrid } from "./utils/grid";

export const createDatePickerEngine = (
  options: EngineOptions = {},
): DatePickerEngine => {
  const locale = options.locale ?? "en-US";
  const weekStartsOn = options.weekStartsOn ?? 0;
  const baseDate = options.initialDate ?? Temporal.Now.plainDateISO();
  const weekdayLabels = getWeekdayLabels(locale, weekStartsOn);

  let state: DatePickerState = {
    visibleYear: baseDate.year,
    visibleMonth: baseDate.month,
    selectedDate: options.initialDate ?? null,
  };

  const listeners = new Set<Listener>();

  const setState = (next: Partial<DatePickerState>) => {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener(state));
  };

  const shiftVisibleDate = (duration: Temporal.DurationLike) => {
    const current = Temporal.PlainDate.from({
      year: state.visibleYear,
      month: state.visibleMonth,
      day: 1,
    });

    const next = current.add(duration);
    setState({ visibleYear: next.year, visibleMonth: next.month });
  };

  const goToToday = () => {
    const today = Temporal.Now.plainDateISO();
    setState({
      selectedDate: today,
      visibleYear: today.year,
      visibleMonth: today.month,
    });
  };

  const getView = (): CalendarView => ({
    year: state.visibleYear,
    month: state.visibleMonth,
    monthLabel: formatMonthLabel(state.visibleYear, state.visibleMonth, locale),
    weekdayLabels,
    days: buildMonthGrid(
      state.visibleYear,
      state.visibleMonth,
      state.selectedDate,
      weekStartsOn,
    ),
  });

  const subscribe = (listener: Listener): Unsubscribe => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  return {
    getState: () => state,
    getView,
    goToPreviousMonth: () => shiftVisibleDate({ months: -1 }),
    goToNextMonth: () => shiftVisibleDate({ months: 1 }),
    goToPreviousYear: () => shiftVisibleDate({ years: -1 }),
    goToNextYear: () => shiftVisibleDate({ years: 1 }),
    goToToday,
    selectDate: (date) => setState({ selectedDate: date }),
    clearDate: () => setState({ selectedDate: null }),
    subscribe,
  };
};
