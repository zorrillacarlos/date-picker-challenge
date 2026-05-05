<template>
  <div class="dp-footer">
    <button
      type="button"
      class="dp-footer__btn dp-footer__btn--clear"
      @click="$emit('clear')"
    >
      Clear
    </button>
    <button
      type="button"
      class="dp-footer__btn dp-footer__btn--today"
      @click="$emit('today')"
    >
      Today
    </button>
  </div>
</template>

<script setup lang="ts">
defineEmits<{
  (event: "clear"): void;
  (event: "today"): void;
}>();
</script>

<style lang="scss" src="./CalendarFooter.scss" scoped />
