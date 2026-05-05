export interface CalendarDay {
  date: Temporal.PlainDate;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  iso: string;
}

export interface CalendarView {
  year: number;
  month: number;
  monthLabel: string;
  weekdayLabels: string[];
  days: CalendarDay[];
}

export interface DatePickerState {
  visibleYear: number;
  visibleMonth: number;
  selectedDate: Temporal.PlainDate | null;
}

export interface DatePickerEngine {
  getState: () => DatePickerState;
  getView: () => CalendarView;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  goToPreviousYear: () => void;
  goToNextYear: () => void;
  selectDate: (date: Temporal.PlainDate | null) => void;
  clearDate: () => void;
  goToToday: () => void;
  subscribe: (listener: Listener) => Unsubscribe;
}

export type Listener = (state: DatePickerState) => void;
export type Unsubscribe = () => void;

export interface EngineOptions {
  initialDate?: Temporal.PlainDate;
  locale?: string;
  weekStartsOn?: 0 | 1;
}

export const Key = {
  Escape: "Escape",
  Enter: "Enter",
  Space: " ",
  ArrowLeft: "ArrowLeft",
  ArrowRight: "ArrowRight",
  ArrowUp: "ArrowUp",
  ArrowDown: "ArrowDown",
  PageUp: "PageUp",
  PageDown: "PageDown",
  Home: "Home",
  End: "End",
} as const;

export interface KeyboardContext {
  days: CalendarDay[];
  focusedIso: string | null;
  selectByIso: (iso: string) => void;
  moveFocus: (iso: string) => void;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  goToPreviousYear: () => void;
  goToNextYear: () => void;
  close: () => void;
}
