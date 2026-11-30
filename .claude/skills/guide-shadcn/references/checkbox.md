---
title: "Checkbox"
description: "Boolean toggle checkbox component with support for single boolean and array-based checkbox groups in forms."
tags: [checkbox, boolean, toggle, checked, handleChange, v-model, form]
---

# Checkbox

Boolean toggle that renders as a styled checkbox.

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `boolean \| 'indeterminate'` | -- | Controlled checked state |
| `defaultChecked` | `boolean` | `false` | Initial checked state (uncontrolled) |
| `disabled` | `boolean` | `false` | Disables the checkbox |
| `required` | `boolean` | `false` | Makes the checkbox required |
| `id` | `string` | -- | Element ID for label association |
| `name` | `string` | -- | Form field name |
| `value` | `string` | -- | Value when used in checkbox groups |

**Emits:** `update:modelValue` -> `boolean | 'indeterminate'`

**Import:**
```ts
import { Checkbox } from '@/components/ui/checkbox'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

const accepted = ref(false)
</script>

<template>
  <div class="flex items-center space-x-2">
    <Checkbox id="terms" v-model="accepted" />
    <Label for="terms">Accept terms and conditions</Label>
  </div>
</template>
```

**In form context (single boolean):**
```vue
<FormField v-slot="{ value, handleChange }" name="acceptTerms" type="checkbox">
  <FormItem class="flex flex-row items-start space-x-3 space-y-0">
    <FormControl>
      <Checkbox :checked="value" @update:checked="handleChange" />
    </FormControl>
    <div class="space-y-1 leading-none">
      <FormLabel>Accept terms and conditions</FormLabel>
      <FormDescription>
        You agree to our Terms of Service and Privacy Policy.
      </FormDescription>
      <FormMessage />
    </div>
  </FormItem>
</FormField>
```

**In form context (checkbox group with array):**
```vue
<script setup lang="ts">
// Schema: items: z.array(z.string()).refine(v => v.length > 0, 'Select at least one')
const items = [
  { id: 'notifications', label: 'Email notifications' },
  { id: 'marketing', label: 'Marketing emails' },
  { id: 'updates', label: 'Product updates' },
]
</script>

<template>
  <FormField name="items">
    <FormItem>
      <FormLabel>Notification preferences</FormLabel>
      <div class="space-y-2">
        <FormField
          v-for="item in items"
          :key="item.id"
          v-slot="{ value, handleChange }"
          name="items"
          type="checkbox"
          :value="item.id"
          :unchecked-value="false"
        >
          <FormItem class="flex flex-row items-start space-x-3 space-y-0">
            <FormControl>
              <Checkbox
                :checked="value.includes(item.id)"
                @update:checked="handleChange"
              />
            </FormControl>
            <FormLabel class="font-normal">{{ item.label }}</FormLabel>
          </FormItem>
        </FormField>
      </div>
      <FormMessage />
    </FormItem>
  </FormField>
</template>
```

**Correct:**
```vue
<!-- Checkbox in form: use :checked + @update:checked with handleChange -->
<Checkbox :checked="value" @update:checked="handleChange" />
```

**Incorrect:**
```vue
<!-- WRONG: v-model inside FormField -->
<Checkbox v-model="accepted" />

<!-- WRONG: v-bind="componentField" on Checkbox (use :checked + handleChange instead) -->
<Checkbox v-bind="componentField" />
```
