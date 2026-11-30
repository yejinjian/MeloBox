---
title: "Input"
description: "Text input component built on native input element, with Label component for standalone labeling."
tags: [input, text, email, password, number, label, v-model, componentField]
---

# Input

Text input component built on native `<input>`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `string` | `'text'` | HTML input type: `text`, `email`, `password`, `number`, `tel`, `url`, `search` |
| `placeholder` | `string` | `''` | Placeholder text |
| `disabled` | `boolean` | `false` | Disables the input |
| `defaultValue` | `string \| number` | -- | Initial value (uncontrolled) |
| `modelValue` | `string \| number` | -- | Controlled value (use with v-model) |
| `class` | `string` | `''` | Additional CSS classes |

**Import:**
```ts
import { Input } from '@/components/ui/input'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Input } from '@/components/ui/input'

const email = ref('')
</script>

<template>
  <Input v-model="email" type="email" placeholder="mail@example.com" />
  <Input type="password" placeholder="Enter password" disabled />
</template>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="email">
  <FormItem>
    <FormLabel>Email</FormLabel>
    <FormControl>
      <Input type="email" placeholder="mail@example.com" v-bind="componentField" />
    </FormControl>
    <FormDescription>We will never share your email.</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```

**With file input:**
```vue
<FormField v-slot="{ componentField }" name="avatar">
  <FormItem>
    <FormLabel>Avatar</FormLabel>
    <FormControl>
      <Input type="file" accept="image/*" v-bind="componentField" />
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>
```

---

## Label

Standalone label component (used outside of form context). Inside forms, use `FormLabel` instead.

| Prop | Type | Default | Description |
|---|---|---|---|
| `for` | `string` | -- | ID of the associated input element |
| `class` | `string` | `''` | Additional CSS classes |

**Import:**
```ts
import { Label } from '@/components/ui/label'
```

**Usage:**
```vue
<Label for="email">Email</Label>
<Input id="email" type="email" placeholder="mail@example.com" />
```
