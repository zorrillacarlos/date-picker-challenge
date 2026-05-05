import type { CalendarDay, KeyboardContext } from "../../core/types";
import { Key } from "../../core/types";

const KEY_DAY_OFFSETS: Record<string, number> = {
  [Key.ArrowLeft]: -1,
  [Key.ArrowRight]: 1,
  [Key.ArrowUp]: -7,
  [Key.ArrowDown]: 7,
};

const moveToMonthByIndex = (
  nextIndex: number,
  context: KeyboardContext,
): boolean => {
  const needsMonthChange = nextIndex < 0 || nextIndex >= context.days.length;

  if (needsMonthChange) {
    nextIndex < 0 ? context.goToPreviousMonth() : context.goToNextMonth();
  }

  return needsMonthChange;
};

const findIndex = (days: CalendarDay[], iso: string | null): number =>
  iso ? days.findIndex((day) => day.iso === iso) : -1;

const handleArrow = (key: string, context: KeyboardContext) => {
  const dayOffset = KEY_DAY_OFFSETS[key];
  const currentIndex = findIndex(context.days, context.focusedIso);

  const startIndex =
    currentIndex === -1
      ? context.days.findIndex((day) => day.isCurrentMonth)
      : currentIndex;

  const nextIndex = startIndex + dayOffset;

  if (moveToMonthByIndex(nextIndex, context)) return;

  context.moveFocus(context.days[nextIndex].iso);
};

const handleSelect = (context: KeyboardContext) => {
  if (!context.focusedIso) return;

  context.selectByIso(context.focusedIso);
};

const handleClose = (context: KeyboardContext) => context.close();

const handleMonthShift =
  (monthOffset: number) =>
  (context: KeyboardContext) => {
    if (monthOffset < 0) context.goToPreviousMonth();
    else context.goToNextMonth();
  };

const KEY_ACTIONS: Record<string, (context: KeyboardContext) => void> = {
  [Key.ArrowLeft]: (ctx) => handleArrow(Key.ArrowLeft, ctx),
  [Key.ArrowRight]: (ctx) => handleArrow(Key.ArrowRight, ctx),
  [Key.ArrowUp]: (ctx) => handleArrow(Key.ArrowUp, ctx),
  [Key.ArrowDown]: (ctx) => handleArrow(Key.ArrowDown, ctx),
  [Key.Enter]: handleSelect,
  [Key.Space]: handleSelect,
  [Key.Escape]: handleClose,
  [Key.PageUp]: handleMonthShift(-1),
  [Key.PageDown]: handleMonthShift(1),
  [Key.Home]: (ctx) => ctx.goToNextYear(),
  [Key.End]: (ctx) => ctx.goToPreviousYear(),
};

const NATIVE_BUTTON_KEYS = new Set<string>([Key.Enter, Key.Space]);

const isNonGridButton = (target: EventTarget | null): boolean => {
  const el = target as HTMLElement | null;

  return el?.tagName === "BUTTON" && !el.hasAttribute("data-iso");
};

export const handleCalendarKeydown = (
  event: KeyboardEvent,
  context: KeyboardContext,
): boolean => {
  if (isNonGridButton(event.target) && NATIVE_BUTTON_KEYS.has(event.key))
    return false;

  const keyAction = KEY_ACTIONS[event.key];

  if (!keyAction) return false;

  event.preventDefault();
  keyAction(context);

  return true;
};
