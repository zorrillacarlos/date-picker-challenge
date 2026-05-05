<template>
  <main class="demo">
    <h1 class="demo__title">Headless Date Picker</h1>
    <p class="demo__subtitle">
      The calendar logic lives in a framework-agnostic engine; <br />
      Vue 3 only renders state and forwards events.
    </p>

    <DatePicker placeholder="Pick a date" @change="updateSelectedDate" />

    <p class="demo__output">
      Selected: <code>{{ formattedDate }}</code>
    </p>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import DatePicker from "../components/date-picker/DatePicker.vue";

const selectedDate = ref<Temporal.PlainDate | null>(null);
const updateSelectedDate = (date: Temporal.PlainDate | null) => {
  selectedDate.value = date;
};

const formattedDate = computed(() =>
  selectedDate.value ? selectedDate.value.toString() : "—",
);
</script>

<style lang="scss" src="./DemoView.scss" />
