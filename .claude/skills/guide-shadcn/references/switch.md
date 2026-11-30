---
title: "Switch"
description: "Toggle switch component for boolean values with form integration support."
tags: [switch, toggle, boolean, checked, handleChange, v-model, form]
---

# Switch

Toggle switch for boolean values.

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `boolean` | -- | Controlled state |
| `defaultChecked` | `boolean` | `false` | Initial state (uncontrolled) |
| `disabled` | `boolean` | `false` | Disables the switch |
| `required` | `boolean` | `false` | Makes the switch required |
| `id` | `string` | -- | Element ID |
| `name` | `string` | -- | Form field name |

**Emits:** `update:modelValue` -> `boolean`

**Import:**
```ts
import { Switch } from '@/components/ui/switch'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

const enabled = ref(false)
</script>

<template>
  <div class="flex items-center space-x-2">
    <Switch id="airplane-mode" v-model="enabled" />
    <Label for="airplane-mode">Airplane Mode</Label>
  </div>
</template>
```

**In form context:**
```vue
<FormField v-slot="{ value, handleChange }" name="notifications" type="checkbox">
  <FormItem class="flex flex-row items-center justify-between rounded-lg border p-4">
    <div class="space-y-0.5">
      <FormLabel class="text-base">Email Notifications</FormLabel>
      <FormDescription>Receive emails about account activity.</FormDescription>
    </div>
    <FormControl>
      <Switch :checked="value" @update:checked="handleChange" />
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>
```

**Correct:**
```vue
<!-- Switch in form: use :checked + @update:checked -->
<Switch :checked="value" @update:checked="handleChange" />
```

**Incorrect:**
```vue
<!-- WRONG: v-model inside FormField -->
<Switch v-model="enabled" />

<!-- WRONG: v-model:checked -->
<Switch v-model:checked="enabled" />
```
