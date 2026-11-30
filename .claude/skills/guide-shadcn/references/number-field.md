---
title: "NumberField"
description: "Numeric input with increment/decrement buttons, built on Reka UI NumberField primitive."
tags: [number, NumberField, NumberFieldInput, NumberFieldIncrement, NumberFieldDecrement, NumberFieldContent, numeric, componentField, v-model]
---

# NumberField

Numeric input with increment/decrement buttons. Built on Reka UI NumberField primitive.

## Sub-components

| Component | Description |
|---|---|
| `NumberField` | Root container, manages numeric state |
| `NumberFieldContent` | Layout wrapper for input and buttons |
| `NumberFieldInput` | The numeric input element |
| `NumberFieldIncrement` | Increment (+) button |
| `NumberFieldDecrement` | Decrement (-) button |

## NumberField Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `number` | -- | Controlled value |
| `defaultValue` | `number` | -- | Initial value (uncontrolled) |
| `min` | `number` | -- | Minimum allowed value |
| `max` | `number` | -- | Maximum allowed value |
| `step` | `number` | `1` | Increment/decrement step |
| `disabled` | `boolean` | `false` | Disables the field |
| `formatOptions` | `Intl.NumberFormatOptions` | -- | Formatting (currency, percent, etc.) |
| `locale` | `string` | -- | Locale for formatting |
| `id` | `string` | -- | Element ID |
| `name` | `string` | -- | Form field name |

**Emits:** `update:modelValue` -> `number`

**Import:**
```ts
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  NumberField, NumberFieldContent, NumberFieldDecrement,
  NumberFieldIncrement, NumberFieldInput,
} from '@/components/ui/number-field'

const quantity = ref(1)
</script>

<template>
  <NumberField v-model="quantity" :min="0" :max="99">
    <NumberFieldContent>
      <NumberFieldDecrement />
      <NumberFieldInput />
      <NumberFieldIncrement />
    </NumberFieldContent>
  </NumberField>
</template>
```

**With currency formatting:**
```vue
<NumberField
  v-model="price"
  :min="0"
  :format-options="{ style: 'currency', currency: 'USD' }"
>
  <NumberFieldContent>
    <NumberFieldDecrement />
    <NumberFieldInput />
    <NumberFieldIncrement />
  </NumberFieldContent>
</NumberField>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="age">
  <FormItem>
    <FormLabel>Age</FormLabel>
    <FormControl>
      <NumberField :min="0" :max="120" v-bind="componentField">
        <NumberFieldContent>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldContent>
      </NumberField>
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>
```
