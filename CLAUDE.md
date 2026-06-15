# Date Picker Challenge — Contexto del Proyecto

## Identidad

Date picker accesible con soporte de teclado completo. Usa la API `Temporal` (TC39) para manejo de fechas. Sin librerías de UI — implementación desde cero.

## Stack

- Vue 3 + Vite
- TypeScript strict
- Temporal API (polyfill/native) para manejo de fechas
- SCSS modular por componente
- Vitest para tests

## Arquitectura — patrón engine + composable

La lógica de dominio vive en `src/core/` (TypeScript puro, sin Vue). Los composables en `src/layout/composables/` wrappean el engine con Vue reactivity:

```
src/
  core/
    DatePickerEngine.ts   ← lógica pura, observable con listeners
    types.ts              ← interfaces, Key enum
    utils/
      date.ts
      grid.ts
  layout/
    composables/
      useDatePicker.ts    ← Vue wrapper del engine
      useFocusManager.ts  ← gestión de foco del calendario
    helpers/
      keyboardHandler.ts  ← lógica de teclado desacoplada
    components/
      date-picker/        ← DatePicker.vue + DatePicker.scss
      calendar-grid/
      calendar-header/
      calendar-footer/
      date-input/
```

## Convenciones locales

- Estilos del componente en `.scss` co-ubicado: `<style scoped lang="scss" src="./Foo.scss" />`
- `shallowRef` para `state` y `view` del engine (se reemplazan enteros, no mutados)
- `engine.subscribe(refresh)` + `onBeforeUnmount(unsubscribe)` para sincronizar Vue con el engine
- `Key` como objeto `as const` en `types.ts` — nunca strings literales para teclas del teclado
- Props con genérico TypeScript: `defineProps<{ locale?: string; weekStartsOn?: 0 | 1 }>()`

Las reglas de código globales de Carlos aplican — ver `~/.claude/CLAUDE.md`.
