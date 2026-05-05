<template>
  <div class="dp-grid" role="grid">
    <div class="dp-grid__weekdays" role="row">
      <span
        v-for="label in weekdayLabels"
        :key="label"
        class="dp-grid__weekday"
        role="columnheader"
      >
        {{ label }}
      </span>
    </div>
    <div class="dp-grid__days" role="rowgroup">
      <button
        v-for="day in days"
        :key="day.iso"
        type="button"
        class="dp-grid__day"
        :data-iso="day.iso"
        :class="{
          'dp-grid__day--outside': !day.isCurrentMonth,
          'dp-grid__day--today': day.isToday,
          'dp-grid__day--selected': day.isSelected,
          'dp-grid__day--focused': focusedIso === day.iso,
        }"
        :tabindex="focusedIso === day.iso ? 0 : -1"
        :aria-selected="day.isSelected"
        :aria-current="day.isToday ? 'date' : undefined"
        role="gridcell"
        @click="$emit('select', day.date)"
        @focus="$emit('focus-day', day.iso)"
      >
        {{ day.dayOfMonth }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalendarDay } from "../../../core/types";

defineProps<{
  weekdayLabels: string[];
  days: CalendarDay[];
  focusedIso: string | null;
}>();

defineEmits<{
  (event: "select", date: Temporal.PlainDate): void;
  (event: "focus-day", iso: string): void;
}>();
</script>

<style lang="scss" src="./CalendarGrid.scss" scoped />
