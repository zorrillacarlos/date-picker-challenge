# Headless Date Picker

A Date Picker built as a technical challenge. The calendar logic lives in a framework-agnostic engine; Vue 3 only renders state and forwards events.

## Run

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # type-check + production build
npm run preview  # serve the production build
```

## Architecture

```
src/
├── core/                          Pure TS — no Vue, no DOM
│   ├── DatePickerEngine.ts        Factory: state, navigation, selection, pub/sub
│   ├── types.ts                   All public interfaces and types
│   └── utils/
│       ├── date.ts           Temporal helpers + Intl formatting
│       └── grid.ts           6×7 grid builder (leading/trailing days)
└── layout/                        Everything the user sees
    ├── components/
    │   ├── date-picker/
    │   │   ├── DatePicker.vue     Composes input + popover, owns keyboard glue
    │   │   └── DatePicker.scss
    │   ├── calendar-header/
    │   │   ├── CalendarHeader.vue Month label + prev/next month/year buttons
    │   │   └── CalendarHeader.scss
    │   ├── calendar-grid/
    │   │   ├── CalendarGrid.vue   6×7 grid of day buttons
    │   │   └── CalendarGrid.scss
    │   ├── calendar-footer/
    │   │   ├── CalendarFooter.vue Clear + Today actions
    │   │   └── CalendarFooter.scss
    │   ├── date-input/
    │   │   └── DateInput.vue      Read-only trigger input
    │   └── DemoView.vue           Demo shell (not part of the component API)
    ├── composables/
    │   ├── useDatePicker.ts       Bridge: engine → shallowRefs, UI state
    │   └── useFocusManager.ts     DOM focus: focusDay + shiftMonthAndPreserveFocus
    ├── helpers/
    │   └── keyboardHandler.ts     Strategy map (key → action), non-grid button guard
    └── styles/
        └── variables.scss         All theme tokens prefixed with --dp-
```

### Why split the Engine from Vue

- **Portability** — the engine compiles without Vue. The same module can drive a React or Web Component wrapper.
- **Testability** — the engine is plain TS. No `mount`, no JSDOM, no reactivity tracking — just call methods and assert state.
- **Clear boundaries** — `core/` owns the calendar; `layout/` owns DOM, focus, and keyboard glue. The engine never reaches into Vue and Vue never duplicates calendar math.

### State management between Engine and Component

The engine exposes a tiny pub/sub API:

```ts
const engine = createDatePickerEngine({ locale, weekStartsOn, initialDate });
engine.subscribe((state) => {
  /* mirror into refs */
});
engine.goToNextMonth();
engine.selectDate(date);
```

`useDatePicker` mirrors `engine.getState()` and `engine.getView()` into two `shallowRef`s. On every engine change the listener overwrites the refs with new objects — Vue picks up the reference change and re-renders. UI-only state (`isOpen`, `focusedIso`, derived `displayValue`) lives in the composable, not in the engine, since it has no place in calendar logic.

`shallowRef` is intentional: the engine returns fresh objects per emission, so deep tracking would be wasted work.

## Temporal API

The engine uses `Temporal.PlainDate` throughout — no legacy `Date` objects in the core logic.

### What changed vs the legacy Date version

| Operation        | Legacy `Date`                          | `Temporal.PlainDate`                                        |
| ---------------- | -------------------------------------- | ----------------------------------------------------------- |
| Today            | `new Date()` + `startOfDay()` firewall | `Temporal.Now.plainDateISO()`                               |
| Month arithmetic | manual modulo in `addMonths()`         | `date.add({ months: n })`                                   |
| Days in month    | `new Date(y, m+1, 0).getDate()`        | `Temporal.PlainYearMonth.from({ year, month }).daysInMonth` |
| Day equality     | three `getX()` comparisons             | `a.equals(b)`                                               |
| ISO string       | manual `padStart` formatting           | `date.toString()`                                           |
| Weekday of first | `getDay()` (0 = Sun)                   | `dayOfWeek` (1 = Mon … 7 = Sun)                             |
| Locale label     | `Intl.DateTimeFormat` + bridge `Date`  | `date.toLocaleString(locale, options)`                      |

### What Temporal.PlainDate eliminates

- **`startOfDay()`** — the old firewall that stripped the time component from every `Date` before comparison. `PlainDate` has no time component in the type system.
- **`addMonths()`** — the manual `year * 12 + month + delta` modulo. `PlainDate.add({ months })` handles year roll-over natively.
- **Manual ISO formatting** — four lines of `padStart`. `PlainDate.toString()` is always ISO 8601.

### Month indexing

`Temporal` uses **1–12** for months (ISO convention). The legacy `Date` used **0–11**. This change propagates through `DatePickerState.visibleMonth`, `buildMonthGrid`, and all engine navigation — everything is now 1-indexed.

### Browser support

Temporal is natively available in Chrome 121+, Safari 17.4+, and Firefox 139+ (2025). No polyfill is needed for modern evergreen targets. TypeScript types live in `lib.esnext.temporal` (TS 5.6+); the project uses TypeScript 6 with `"lib": ["ESNext", ...]`.

## Accessibility

### Keyboard shortcuts

| Key                   | Action                     |
| --------------------- | -------------------------- |
| `Click` / `Focus`     | Open calendar              |
| `Enter` / `ArrowDown` | Open calendar (from input) |
| `Arrow keys`          | Move focus between days    |
| `Enter` / `Space`     | Select focused day         |
| `PageUp` / `PageDown` | Previous / next month      |
| `End` / `Home`        | Previous / next year       |
| `Esc`                 | Close calendar             |

Arrow navigation rolls over month boundaries automatically — pressing `ArrowLeft` on the 1st moves to the last day of the previous month. Header nav buttons (`«`, `‹`, `›`, `»`) and footer buttons (`Clear`, `Today`) respond to `Enter` natively as standard `<button>` elements.

### ARIA

| Element      | Attribute                                         |
| ------------ | ------------------------------------------------- |
| Popover      | `role="dialog"` + `aria-label="Choose date"`      |
| Day grid     | `role="grid"` / `role="gridcell"`                 |
| Selected day | `aria-selected="true"`                            |
| Today        | `aria-current="date"`                             |
| Input        | `aria-expanded` + `aria-haspopup="dialog"`        |
| Nav buttons  | `aria-label` (e.g. "Previous month", "Next year") |

### Focus management

Only the focused day has `tabindex="0"`; all others are `-1`. This creates a single tab stop inside the grid (roving tabindex pattern). When the calendar opens, focus moves to the selected day, or today, or the first day of the month if neither applies.

## Theming

All colors, radii, sizes, and spacing live in `variables.scss` as `--dp-*` custom properties. Override at `:root` (or any ancestor) to re-skin without touching the components. A dark-mode block is included via `prefers-color-scheme`.
