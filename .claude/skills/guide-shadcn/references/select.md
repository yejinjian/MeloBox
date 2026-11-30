---
title: "Select"
description: "Dropdown select component composed of multiple sub-components for single-value selection."
tags: [select, dropdown, SelectTrigger, SelectContent, SelectItem, SelectValue, SelectGroup, SelectLabel, SelectSeparator, componentField, v-model]
---

# Select

Dropdown select component composed of multiple sub-components.

## Sub-components

| Component | Description |
|---|---|
| `Select` | Root container, manages open/close state and value |
| `SelectTrigger` | The button that opens the dropdown |
| `SelectValue` | Displays the selected value inside the trigger |
| `SelectContent` | The dropdown panel |
| `SelectGroup` | Groups related items with a label |
| `SelectItem` | Individual selectable option |
| `SelectLabel` | Label for a SelectGroup |
| `SelectSeparator` | Visual divider between groups |
| `SelectScrollUpButton` | Scroll indicator at top |
| `SelectScrollDownButton` | Scroll indicator at bottom |

## Select Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `string` | -- | Controlled selected value |
| `defaultValue` | `string` | -- | Initial value (uncontrolled) |
| `disabled` | `boolean` | `false` | Disables the select |
| `required` | `boolean` | `false` | Makes selection required |
| `name` | `string` | -- | Form field name |
| `open` | `boolean` | -- | Controlled open state |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | Text direction |

## SelectTrigger Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | `''` | Additional CSS classes |
| `id` | `string` | -- | Element ID |
| `disabled` | `boolean` | `false` | Disables the trigger |

## SelectContent Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `position` | `'popper' \| 'item-aligned'` | `'popper'` | Positioning strategy |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Preferred side (popper only) |
| `sideOffset` | `number` | `0` | Offset from trigger (popper only) |
| `class` | `string` | `''` | Additional CSS classes |

## SelectItem Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | required | Value submitted with form |
| `disabled` | `boolean` | `false` | Disables this option |
| `textValue` | `string` | -- | Text for typeahead (defaults to child text) |

**Import:**
```ts
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Select, SelectContent, SelectGroup, SelectItem,
  SelectLabel, SelectTrigger, SelectValue,
} from '@/components/ui/select'

const fruit = ref('')
</script>

<template>
  <Select v-model="fruit">
    <SelectTrigger class="w-[180px]">
      <SelectValue placeholder="Select a fruit" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Fruits</SelectLabel>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="orange">Orange</SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
</template>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="language">
  <FormItem>
    <FormLabel>Language</FormLabel>
    <Select v-bind="componentField">
      <FormControl>
        <SelectTrigger>
          <SelectValue placeholder="Select a language" />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="fr">French</SelectItem>
        <SelectItem value="de">German</SelectItem>
        <SelectItem value="es">Spanish</SelectItem>
      </SelectContent>
    </Select>
    <FormDescription>Language used in the dashboard.</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```

**With groups and separators:**
```vue
<Select v-bind="componentField">
  <FormControl>
    <SelectTrigger>
      <SelectValue placeholder="Select a timezone" />
    </SelectTrigger>
  </FormControl>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>North America</SelectLabel>
      <SelectItem value="est">Eastern (UTC-5)</SelectItem>
      <SelectItem value="cst">Central (UTC-6)</SelectItem>
      <SelectItem value="pst">Pacific (UTC-8)</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Europe</SelectLabel>
      <SelectItem value="gmt">GMT (UTC+0)</SelectItem>
      <SelectItem value="cet">CET (UTC+1)</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>
```

**Correct:**
```vue
<!-- Select in form: v-bind="componentField" goes on Select, FormControl wraps SelectTrigger -->
<Select v-bind="componentField">
  <FormControl>
    <SelectTrigger>
      <SelectValue placeholder="Pick one" />
    </SelectTrigger>
  </FormControl>
  <SelectContent>...</SelectContent>
</Select>
```

**Incorrect:**
```vue
<!-- WRONG: componentField on SelectTrigger -->
<Select>
  <SelectTrigger v-bind="componentField">...</SelectTrigger>
</Select>

<!-- WRONG: FormControl wrapping Select instead of SelectTrigger -->
<FormControl>
  <Select v-bind="componentField">
    <SelectTrigger>...</SelectTrigger>
  </Select>
</FormControl>
```
