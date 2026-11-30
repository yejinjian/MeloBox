---
title: "Calendar"
description: "Date picker — requires @internationalized/date for DateValue. Props: mode single/multiple/range, numberOfMonths, disabled dates, fixedWeeks, weekStartsOn."
tags: [calendar, date-picker, DateValue, internationalized-date]
---

## Calendar

Date picker calendar built on Reka UI Calendar primitives. Uses `@internationalized/date` for date values — **not native `Date` objects**.

**Sub-components:** `Calendar` (single wrapper component — internal sub-components are handled automatically)

### Calendar Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `model-value` | `DateValue \| DateValue[]` | — | Controlled selected date(s) |
| `default-value` | `DateValue` | — | Default selected date |
| `placeholder` | `DateValue` | — | Determines which month to display when no date is selected |
| `default-placeholder` | `DateValue` | — | Default placeholder date |
| `multiple` | `boolean` | `false` | Allow selecting multiple dates |
| `min-value` | `DateValue` | — | Minimum selectable date |
| `max-value` | `DateValue` | — | Maximum selectable date |
| `disabled` | `boolean` | `false` | Disable the entire calendar |
| `readonly` | `boolean` | `false` | Make the calendar read-only |
| `is-date-disabled` | `Matcher` | — | Function returning `true` for dates that should be disabled |
| `is-date-unavailable` | `Matcher` | — | Function returning `true` for dates that should appear unavailable |
| `locale` | `string` | `'en-US'` | Locale for formatting dates and weekday names |
| `number-of-months` | `number` | `1` | Number of months to display side by side |
| `paged-navigation` | `boolean` | `false` | Navigate by `numberOfMonths` instead of 1 month at a time |
| `fixed-weeks` | `boolean` | `false` | Always display 6 weeks in the calendar grid |
| `initial-focus` | `boolean` | `false` | Auto-focus the selected/today/first day on mount |
| `prevent-deselect` | `boolean` | `false` | Prevent deselecting a date without selecting another |
| `weekday-format` | `'narrow' \| 'short' \| 'long'` | `'narrow'` | Format for weekday header strings |
| `week-starts-on` | `0-6` | `0` | Day of the week to start on (0=Sunday) |
| `calendar-label` | `string` | — | Accessible label for the calendar |
| `dir` | `'ltr' \| 'rtl'` | — | Reading direction |
| `next-page` | `(placeholder: DateValue) => DateValue` | — | Custom function to compute the next page |
| `prev-page` | `(placeholder: DateValue) => DateValue` | — | Custom function to compute the previous page |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:model-value` | `DateValue` | Emitted when the selected date changes |
| `update:placeholder` | `DateValue` | Emitted when the placeholder/displayed month changes |

**Example 1 — Basic calendar:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Calendar } from '@/components/ui/calendar'
import type { DateValue } from '@internationalized/date'

const date = ref<DateValue>()
</script>

<template>
  <Calendar v-model="date" />
</template>
```

**Example 2 — Calendar with min/max and disabled dates:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Calendar } from '@/components/ui/calendar'
import { CalendarDate, type DateValue } from '@internationalized/date'

const date = ref<DateValue>()

const minDate = new CalendarDate(2025, 1, 1)
const maxDate = new CalendarDate(2025, 12, 31)

function isWeekend(date: DateValue) {
  const dayOfWeek = date.toDate('UTC').getDay()
  return dayOfWeek === 0 || dayOfWeek === 6
}
</script>

<template>
  <Calendar
    v-model="date"
    :min-value="minDate"
    :max-value="maxDate"
    :is-date-disabled="isWeekend"
    fixed-weeks
  />
</template>
```

**Example 3 — Multi-month calendar:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Calendar } from '@/components/ui/calendar'
import type { DateValue } from '@internationalized/date'

const date = ref<DateValue>()
</script>

<template>
  <Calendar
    v-model="date"
    :number-of-months="2"
    paged-navigation
    class="rounded-md border"
  />
</template>
```

> **Important:** Install `@internationalized/date` as a dependency. Calendar values are `DateValue` (from that package), not native JS `Date`. Use `CalendarDate`, `CalendarDateTime`, or `ZonedDateTime` constructors.

---
