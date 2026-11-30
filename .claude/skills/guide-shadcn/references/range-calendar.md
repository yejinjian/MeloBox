---
title: "Range Calendar"
description: "Date range selection calendar using @internationalized/date. Shares sub-components with Calendar. v-model for start/end date range."
tags: [range-calendar, date-range, DateValue, internationalized-date]
---

# Range Calendar

A calendar component for selecting a date range. Built on the same Reka UI Calendar primitives as Calendar, using `@internationalized/date` for date values.

**Install:**

```bash
npx shadcn-vue@latest add range-calendar
```

**Required dependency:** `@internationalized/date`

## RangeCalendar Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `model-value` | `DateRange` | — | Controlled selected range `{ start: DateValue, end: DateValue }` |
| `default-value` | `DateRange` | — | Default selected range |
| `placeholder` | `DateValue` | — | Determines which month to display |
| `min-value` | `DateValue` | — | Minimum selectable date |
| `max-value` | `DateValue` | — | Maximum selectable date |
| `disabled` | `boolean` | `false` | Disable the calendar |
| `readonly` | `boolean` | `false` | Make the calendar read-only |
| `is-date-disabled` | `Matcher` | — | Function returning `true` for disabled dates |
| `is-date-unavailable` | `Matcher` | — | Function returning `true` for unavailable dates |
| `locale` | `string` | `'en-US'` | Locale for formatting |
| `number-of-months` | `number` | `1` | Number of months to display |
| `paged-navigation` | `boolean` | `false` | Navigate by `numberOfMonths` at a time |
| `fixed-weeks` | `boolean` | `false` | Always display 6 weeks |
| `week-starts-on` | `0-6` | `0` | Day of the week to start on (0=Sunday) |
| `calendar-label` | `string` | — | Accessible label |
| `dir` | `'ltr' \| 'rtl'` | — | Reading direction |

### DateRange Type

```typescript
import type { DateValue } from '@internationalized/date'

interface DateRange {
  start: DateValue
  end: DateValue
}
```

### Events

| Event | Payload | Description |
|---|---|---|
| `update:model-value` | `DateRange` | Emitted when the selected range changes |
| `update:placeholder` | `DateValue` | Emitted when the displayed month changes |

**Import:**

```ts
import { RangeCalendar } from '@/components/ui/range-calendar'
```

## Example 1 — Basic Range Calendar

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RangeCalendar } from '@/components/ui/range-calendar'
import type { DateValue } from '@internationalized/date'

const range = ref<{ start: DateValue; end: DateValue }>()
</script>

<template>
  <RangeCalendar v-model="range" class="rounded-md border" />
</template>
```

## Example 2 — Two-Month Range Calendar

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RangeCalendar } from '@/components/ui/range-calendar'
import type { DateValue } from '@internationalized/date'

const range = ref<{ start: DateValue; end: DateValue }>()
</script>

<template>
  <RangeCalendar
    v-model="range"
    :number-of-months="2"
    paged-navigation
    class="rounded-md border"
  />
</template>
```

## Example 3 — Range Calendar with Constraints

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RangeCalendar } from '@/components/ui/range-calendar'
import { CalendarDate, today, getLocalTimeZone, type DateValue } from '@internationalized/date'

const range = ref<{ start: DateValue; end: DateValue }>()
const todayDate = today(getLocalTimeZone())
const maxDate = todayDate.add({ months: 3 })

function isWeekend(date: DateValue) {
  const dayOfWeek = date.toDate('UTC').getDay()
  return dayOfWeek === 0 || dayOfWeek === 6
}
</script>

<template>
  <RangeCalendar
    v-model="range"
    :min-value="todayDate"
    :max-value="maxDate"
    :is-date-disabled="isWeekend"
    class="rounded-md border"
  />
</template>
```

> **Important:** Install `@internationalized/date` as a dependency. Range calendar values use `DateValue` (not native JS `Date`). Use `CalendarDate`, `CalendarDateTime`, or `ZonedDateTime` constructors.

---
