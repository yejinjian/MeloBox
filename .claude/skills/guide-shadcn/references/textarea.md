---
title: "Textarea"
description: "Multi-line text input component for longer text content."
tags: [textarea, text, multiline, v-model, componentField]
---

# Textarea

Multi-line text input.

| Prop | Type | Default | Description |
|---|---|---|---|
| `placeholder` | `string` | `''` | Placeholder text |
| `disabled` | `boolean` | `false` | Disables the textarea |
| `rows` | `number` | -- | Number of visible text rows |
| `modelValue` | `string` | -- | Controlled value (use with v-model) |
| `defaultValue` | `string` | -- | Initial value (uncontrolled) |
| `class` | `string` | `''` | Additional CSS classes |

**Import:**
```ts
import { Textarea } from '@/components/ui/textarea'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Textarea } from '@/components/ui/textarea'

const bio = ref('')
</script>

<template>
  <Textarea v-model="bio" placeholder="Tell us about yourself" :rows="4" />
</template>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="bio">
  <FormItem>
    <FormLabel>Bio</FormLabel>
    <FormControl>
      <Textarea
        placeholder="Tell us about yourself..."
        class="min-h-[120px] resize-none"
        v-bind="componentField"
      />
    </FormControl>
    <FormDescription>Max 500 characters.</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```
