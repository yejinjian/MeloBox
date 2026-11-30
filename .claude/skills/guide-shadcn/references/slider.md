---
title: "Slider"
description: "Range slider component for numeric values with support for single and multi-thumb configurations."
tags: [slider, range, numeric, number, array, componentField, v-model]
---

# Slider

Range slider for numeric values. Accepts an array of numbers (supports multi-thumb).

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `number[]` | -- | Controlled value(s) |
| `defaultValue` | `number[]` | `[0]` | Initial value(s) |
| `min` | `number` | `0` | Minimum value |
| `max` | `number` | `100` | Maximum value |
| `step` | `number` | `1` | Step increment |
| `disabled` | `boolean` | `false` | Disables the slider |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction |
| `minStepsBetweenThumbs` | `number` | `0` | Minimum gap between thumbs (multi-thumb) |
| `inverted` | `boolean` | `false` | Invert the slider direction |

**Emits:** `update:modelValue` -> `number[]`

**Import:**
```ts
import { Slider } from '@/components/ui/slider'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from '@/components/ui/slider'

const volume = ref([50])
</script>

<template>
  <Slider v-model="volume" :max="100" :step="1" class="w-[300px]" />
  <p>Volume: {{ volume[0] }}%</p>
</template>
```

**Multi-thumb range:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from '@/components/ui/slider'

const priceRange = ref([20, 80])
</script>

<template>
  <Slider v-model="priceRange" :max="100" :min-steps-between-thumbs="10" />
  <p>${{ priceRange[0] }} - ${{ priceRange[1] }}</p>
</template>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="temperature">
  <FormItem>
    <FormLabel>Temperature: {{ componentField.modelValue?.[0] ?? 0 }}</FormLabel>
    <FormControl>
      <Slider v-bind="componentField" :max="100" :step="1" />
    </FormControl>
    <FormDescription>Adjust the model temperature.</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```

Note: For Slider in zod schema, use `z.array(z.number())` since Slider expects/returns an array.
