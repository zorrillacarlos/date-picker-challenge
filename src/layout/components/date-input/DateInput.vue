<template>
  <input
    type="text"
    class="dp-input"
    readonly
    :value="value"
    :placeholder="placeholder ?? 'Select a date'"
    :aria-expanded="isOpen"
    aria-haspopup="dialog"
    @click="$emit('open')"
    @focus="$emit('open')"
    @keydown="$emit('keydown', $event)"
  />
</template>

<script setup lang="ts">
defineProps<{
  value: string;
  placeholder?: string;
  isOpen: boolean;
}>();

defineEmits<{
  (event: "open"): void;
  (event: "keydown", payload: KeyboardEvent): void;
}>();
</script>
