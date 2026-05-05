<template>
  <div ref="rootRef" class="dp-root" @keydown="onCalendarKeydown">
    <DateInput
      :value="displayValue"
      :placeholder="placeholder"
      :is-open="isOpen"
      @open="setOpen(true)"
      @keydown="onInputKeydown"
    />
    <div
      v-if="isOpen"
      class="dp-popover"
      role="dialog"
      aria-label="Choose date"
    >
      <CalendarHeader
        :month-label="view.monthLabel"
        @previous="goToPreviousMonth"
        @next="goToNextMonth"
        @previous-year="goToPreviousYear"
        @next-year="goToNextYear"
      />
      <CalendarGrid
        :weekday-labels="view.weekdayLabels"
        :days="view.days"
        :focused-iso="focusedIso"
        @select="selectDate"
        @focus-day="(iso) => (focusedIso = iso)"
      />
      <CalendarFooter @clear="clearDate" @today="goToToday" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useDatePicker } from "../../composables/useDatePicker";
import { useFocusManager } from "../../composables/useFocusManager";
import { handleCalendarKeydown } from "../../helpers/keyboardHandler";
import { Key } from "../../../core/types";
import DateInput from "../date-input/DateInput.vue";
import CalendarHeader from "../calendar-header/CalendarHeader.vue";
import CalendarGrid from "../calendar-grid/CalendarGrid.vue";
import CalendarFooter from "../calendar-footer/CalendarFooter.vue";

const props = defineProps<{
  locale?: string;
  weekStartsOn?: 0 | 1;
  initialDate?: Temporal.PlainDate;
  placeholder?: string;
}>();

const emit = defineEmits<{
  (event: "change", date: Temporal.PlainDate | null): void;
}>();

const {
  state,
  view,
  isOpen,
  focusedIso,
  displayValue,
  setOpen,
  selectDate,
  engine,
} = useDatePicker({
  locale: props.locale,
  weekStartsOn: props.weekStartsOn,
  initialDate: props.initialDate,
});

const {
  goToPreviousMonth,
  goToNextMonth,
  goToPreviousYear,
  goToNextYear,
  clearDate,
  goToToday,
} = engine;

const rootRef = ref<HTMLElement | null>(null);
const { focusDay, shiftMonthAndPreserveFocus } = useFocusManager(
  rootRef,
  focusedIso,
  view,
);

const onCalendarKeydown = (event: KeyboardEvent) => {
  handleCalendarKeydown(event, {
    days: view.value.days,
    focusedIso: focusedIso.value,
    selectByIso: (iso) => {
      const day = view.value.days.find((entry) => entry.iso === iso);
      if (day) selectDate(day.date);
    },
    moveFocus: focusDay,
    goToPreviousMonth: () => shiftMonthAndPreserveFocus(goToPreviousMonth),
    goToNextMonth: () => shiftMonthAndPreserveFocus(goToNextMonth),
    goToPreviousYear: () => shiftMonthAndPreserveFocus(goToPreviousYear),
    goToNextYear: () => shiftMonthAndPreserveFocus(goToNextYear),
    close: () => setOpen(false),
  });
};

const onInputKeydown = (event: KeyboardEvent) => {
  if (event.key === Key.Escape) {
    setOpen(false);
    return;
  }
  if (event.key === Key.Enter || event.key === Key.ArrowDown) {
    event.preventDefault();
    setOpen(true);
  }
};

const onDocumentClick = (event: MouseEvent) => {
  if (!rootRef.value) return;
  if (!rootRef.value.contains(event.target as Node)) setOpen(false);
};

watch(
  () => state.value.selectedDate,
  (value) => emit("change", value),
);

watch(isOpen, (open) => {
  if (open) {
    document.addEventListener("mousedown", onDocumentClick);
    if (focusedIso.value) focusDay(focusedIso.value);
  } else {
    document.removeEventListener("mousedown", onDocumentClick);
  }
});
</script>

<style lang="scss" src="./DatePicker.scss" scoped />
