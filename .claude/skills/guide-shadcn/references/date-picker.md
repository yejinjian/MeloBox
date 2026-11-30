---
title: "Date Picker"
description: "Date picker composed from Popover + Calendar or RangeCalendar. Not a standalone component — it is a composition pattern. Supports single date and date range selection."
tags: [date-picker, popover, calendar, range-calendar, DateValue, composition]
---

# Date Picker

The date picker is **not a standalone shadcn-vue component** — it is a composition of `Popover` + `Calendar` (for single dates) or `Popover` + `RangeCalendar` (for date ranges). The trigger is a `Button` styled to look like a form input.

**Required components:**

```bash
npx shadcn-vue@latest add popover calendar button
# For date range picker:
npx shadcn-vue@latest add range-calendar
```

**Required dependency:** `@internationalized/date`

## Example 1 — Single Date Picker

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { CalendarDate, DateFormatter, getLocalTimeZone, type DateValue } from '@internationalized/date'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { CalendarIcon } from 'lucide-vue-next'

const date = ref<DateValue>()

const df = new DateFormatter('en-US', { dateStyle: 'long' })

const displayValue = computed(() =>
  date.value ? df.format(date.value.toDate(getLocalTimeZone())) : 'Pick a date'
)
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        :class="cn('w-[280px] justify-start text-left font-normal', !date && 'text-muted-foreground')"
      >
        <CalendarIcon class="mr-2 h-4 w-4" />
        {{ displayValue }}
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-0">
      <Calendar v-model="date" initial-focus />
    </PopoverContent>
  </Popover>
</template>
```

## Example 2 — Date Range Picker

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { DateFormatter, getLocalTimeZone, type DateValue } from '@internationalized/date'
import { RangeCalendar } from '@/components/ui/range-calendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { CalendarIcon } from 'lucide-vue-next'

const range = ref<{ start: DateValue; end: DateValue }>()

const df = new DateFormatter('en-US', { dateStyle: 'medium' })

const displayValue = computed(() => {
  if (!range.value?.start) return 'Pick a date range'
  const start = df.format(range.value.start.toDate(getLocalTimeZone()))
  const end = range.value.end ? df.format(range.value.end.toDate(getLocalTimeZone())) : '...'
  return `${start} - ${end}`
})
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        :class="cn('w-[300px] justify-start text-left font-normal', !range && 'text-muted-foreground')"
      >
        <CalendarIcon class="mr-2 h-4 w-4" />
        {{ displayValue }}
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-0" align="start">
      <RangeCalendar v-model="range" :number-of-months="2" initial-focus />
    </PopoverContent>
  </Popover>
</template>
```

## Example 3 — Date Picker in Form

```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import { DateFormatter, getLocalTimeZone, type DateValue } from '@internationalized/date'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  FormControl, FormField, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form'
import { cn } from '@/lib/utils'
import { CalendarIcon } from 'lucide-vue-next'

const df = new DateFormatter('en-US', { dateStyle: 'long' })

const formSchema = toTypedSchema(z.object({
  dob: z.any().refine(v => v, 'Date of birth is required'),
}))

const { handleSubmit } = useForm({ validationSchema: formSchema })
const onSubmit = handleSubmit((values) => console.log(values))
</script>

<template>
  <form @submit="onSubmit" class="space-y-8">
    <FormField v-slot="{ value, setValue }" name="dob">
      <FormItem class="flex flex-col">
        <FormLabel>Date of birth</FormLabel>
        <Popover>
          <PopoverTrigger as-child>
            <FormControl>
              <Button
                variant="outline"
                :class="cn('w-[240px] pl-3 text-left font-normal', !value && 'text-muted-foreground')"
              >
                <span>{{ value ? df.format(value.toDate(getLocalTimeZone())) : 'Pick a date' }}</span>
                <CalendarIcon class="ml-auto h-4 w-4 opacity-50" />
              </Button>
            </FormControl>
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0">
            <Calendar :model-value="value" @update:model-value="setValue" initial-focus />
          </PopoverContent>
        </Popover>
        <FormMessage />
      </FormItem>
    </FormField>
    <Button type="submit">Submit</Button>
  </form>
</template>
```

> **Key pattern:** In forms, use `v-slot="{ value, setValue }"` on FormField instead of `componentField`, since the date picker is a composed component (Popover + Calendar), not a single input.

---
