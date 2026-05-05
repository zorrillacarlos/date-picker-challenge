<template>
  <div class="dp-header">
    <div class="dp-header__group">
      <button
        type="button"
        class="dp-header__nav dp-header__nav--year"
        aria-label="Previous year"
        @click="$emit('previous-year')"
      >
        «
      </button>
      <button
        type="button"
        class="dp-header__nav"
        aria-label="Previous month"
        @click="$emit('previous')"
      >
        ‹
      </button>
    </div>

    <span class="dp-header__label" aria-live="polite">
      {{ monthLabel }}
    </span>

    <div class="dp-header__group">
      <button
        type="button"
        class="dp-header__nav"
        aria-label="Next month"
        @click="$emit('next')"
      >
        ›
      </button>
      <button
        type="button"
        class="dp-header__nav dp-header__nav--year"
        aria-label="Next year"
        @click="$emit('next-year')"
      >
        »
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ monthLabel: string }>();

defineEmits<{
  (event: "previous"): void;
  (event: "next"): void;
  (event: "previous-year"): void;
  (event: "next-year"): void;
}>();
</script>

<style lang="scss" src="./CalendarHeader.scss" scoped />
