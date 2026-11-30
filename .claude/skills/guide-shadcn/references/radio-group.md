---
title: "RadioGroup"
description: "Group of mutually exclusive radio options for single-value selection."
tags: [radio, RadioGroup, RadioGroupItem, componentField, v-model, form]
---

# RadioGroup

Group of mutually exclusive radio options.

## Sub-components

| Component | Description |
|---|---|
| `RadioGroup` | Root container, manages selected value |
| `RadioGroupItem` | Individual radio option |

## RadioGroup Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `string` | -- | Controlled selected value |
| `defaultValue` | `string` | -- | Initial value (uncontrolled) |
| `disabled` | `boolean` | `false` | Disables all items |
| `required` | `boolean` | `false` | Makes selection required |
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | Layout direction |
| `name` | `string` | -- | Form field name |

## RadioGroupItem Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | required | Value for this option |
| `disabled` | `boolean` | `false` | Disables this option |
| `id` | `string` | -- | Element ID for label association |

**Import:**
```ts
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

const plan = ref('comfortable')
</script>

<template>
  <RadioGroup v-model="plan">
    <div class="flex items-center space-x-2">
      <RadioGroupItem id="r1" value="default" />
      <Label for="r1">Default</Label>
    </div>
    <div class="flex items-center space-x-2">
      <RadioGroupItem id="r2" value="comfortable" />
      <Label for="r2">Comfortable</Label>
    </div>
    <div class="flex items-center space-x-2">
      <RadioGroupItem id="r3" value="compact" />
      <Label for="r3">Compact</Label>
    </div>
  </RadioGroup>
</template>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="notificationType">
  <FormItem class="space-y-3">
    <FormLabel>Notify me about...</FormLabel>
    <FormControl>
      <RadioGroup class="flex flex-col space-y-1" v-bind="componentField">
        <FormItem class="flex items-center space-x-3 space-y-0">
          <FormControl>
            <RadioGroupItem value="all" />
          </FormControl>
          <FormLabel class="font-normal">All new messages</FormLabel>
        </FormItem>
        <FormItem class="flex items-center space-x-3 space-y-0">
          <FormControl>
            <RadioGroupItem value="mentions" />
          </FormControl>
          <FormLabel class="font-normal">Direct messages and mentions</FormLabel>
        </FormItem>
        <FormItem class="flex items-center space-x-3 space-y-0">
          <FormControl>
            <RadioGroupItem value="none" />
          </FormControl>
          <FormLabel class="font-normal">Nothing</FormLabel>
        </FormItem>
      </RadioGroup>
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>
```

**Correct:**
```vue
<!-- RadioGroup in form: v-bind="componentField" on RadioGroup -->
<RadioGroup v-bind="componentField">
  <RadioGroupItem value="opt1" />
</RadioGroup>
```

**Incorrect:**
```vue
<!-- WRONG: componentField on RadioGroupItem -->
<RadioGroup>
  <RadioGroupItem v-bind="componentField" value="opt1" />
</RadioGroup>
```
