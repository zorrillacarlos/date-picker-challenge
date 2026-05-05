import { nextTick, type Ref } from "vue";
import type { CalendarView } from "../../core/types";

export const useFocusManager = (
  rootRef: Ref<HTMLElement | null>,
  focusedIso: Ref<string | null>,
  view: Ref<CalendarView>,
) => {
  const focusDay = (iso: string) => {
    focusedIso.value = iso;
    nextTick(() => {
      rootRef.value
        ?.querySelector<HTMLButtonElement>(`[data-iso="${iso}"]`)
        ?.focus();
    });
  };

  const getDayOfMonthFromIso = (iso: string): string => iso.split("-")[2];

  const findSameDayInCurrentMonth = (dayOfMonth: string): string | null =>
    view.value.days.find(
      (day) => day.isCurrentMonth && day.iso.endsWith(`-${dayOfMonth}`),
    )?.iso ?? null;

  const findFirstDayInCurrentMonth = (): string | null =>
    view.value.days.find((day) => day.isCurrentMonth)?.iso ?? null;

  const focusBestAvailableDay = (previousFocusedIso: string | null) => {
    if (!previousFocusedIso) return;

    const previousDayOfMonth = getDayOfMonthFromIso(previousFocusedIso);
    const targetIso =
      findSameDayInCurrentMonth(previousDayOfMonth) ??
      findFirstDayInCurrentMonth();

    if (!targetIso) return;
    focusDay(targetIso);
  };

  const shiftMonthAndPreserveFocus = (shiftMonth: () => void) => {
    const previousFocusedIso = focusedIso.value;
    shiftMonth();
    focusBestAvailableDay(previousFocusedIso);
  };

  return { focusDay, shiftMonthAndPreserveFocus };
};
