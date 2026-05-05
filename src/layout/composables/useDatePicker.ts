import { computed, onBeforeUnmount, ref, shallowRef } from "vue";
import { createDatePickerEngine } from "../../core/DatePickerEngine";
import type {
  CalendarDay,
  CalendarView,
  DatePickerState,
  EngineOptions,
} from "../../core/types";
import { formatDisplayDate } from "../../core/utils/date";

const getInitialFocusIso = (days: CalendarDay[]): string | null => {
  const selected = days.find((day) => day.isSelected);
  if (selected) return selected.iso;

  const today = days.find((day) => day.isCurrentMonth && day.isToday);
  if (today) return today.iso;

  return days.find((day) => day.isCurrentMonth)?.iso ?? null;
};

export const useDatePicker = (options: EngineOptions = {}) => {
  const locale = options.locale ?? "en-US";
  const engine = createDatePickerEngine(options);
  const state = shallowRef<DatePickerState>(engine.getState());
  const view = shallowRef<CalendarView>(engine.getView());
  const isOpen = ref(false);
  const focusedIso = ref<string | null>(null);

  const refresh = () => {
    state.value = engine.getState();
    view.value = engine.getView();
  };

  const unsubscribe = engine.subscribe(refresh);
  onBeforeUnmount(unsubscribe);

  const setOpen = (value: boolean) => {
    isOpen.value = value;
    if (value) focusedIso.value = getInitialFocusIso(view.value.days);
  };

  const selectDate = (date: Temporal.PlainDate) => {
    engine.selectDate(date);
    focusedIso.value =
      view.value.days.find((day) => day.isSelected)?.iso ?? null;
    setOpen(false);
  };

  const displayValue = computed(() =>
    state.value.selectedDate
      ? formatDisplayDate(state.value.selectedDate, locale)
      : "",
  );

  return {
    state,
    view,
    isOpen,
    focusedIso,
    displayValue,
    setOpen,
    selectDate,
    engine,
  };
};

export type UseDatePickerReturn = ReturnType<typeof useDatePicker>;
