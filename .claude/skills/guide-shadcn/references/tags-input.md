---
title: "TagsInput"
description: "Multi-value tag input component for adding and removing string tags."
tags: [tags, TagsInput, TagsInputInput, TagsInputItem, TagsInputItemText, TagsInputItemDelete, TagsInputClear, array, componentField, v-model]
---

# TagsInput

Multi-value tag input allowing users to add and remove string tags.

## Sub-components

| Component | Description |
|---|---|
| `TagsInput` | Root container |
| `TagsInputInput` | The text input for typing new tags |
| `TagsInputItem` | A rendered tag |
| `TagsInputItemText` | Text display inside a tag |
| `TagsInputItemDelete` | Remove button inside a tag |
| `TagsInputClear` | Button to clear all tags |

## TagsInput Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `string[]` | required | Array of current tags |
| `addOnPaste` | `boolean` | `false` | Add tags from pasted text |
| `duplicate` | `boolean` | `false` | Allow duplicate tags |
| `disabled` | `boolean` | `false` | Disables the input |
| `delimiter` | `string` | `','` | Separator for pasting multiple tags |
| `max` | `number` | -- | Maximum number of tags |
| `id` | `string` | -- | Element ID |
| `name` | `string` | -- | Form field name |

**Emits:** `update:modelValue` -> `string[]`

**Import:**
```ts
import {
  TagsInput,
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputItemText,
  TagsInputClear,
} from '@/components/ui/tags-input'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  TagsInput, TagsInputInput, TagsInputItem,
  TagsInputItemDelete, TagsInputItemText,
} from '@/components/ui/tags-input'

const tags = ref(['Vue', 'TypeScript'])
</script>

<template>
  <TagsInput v-model="tags">
    <TagsInputItem v-for="tag in tags" :key="tag" :value="tag">
      <TagsInputItemText />
      <TagsInputItemDelete />
    </TagsInputItem>
    <TagsInputInput placeholder="Add tag..." />
  </TagsInput>
</template>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="skills">
  <FormItem>
    <FormLabel>Skills</FormLabel>
    <FormControl>
      <TagsInput v-bind="componentField">
        <TagsInputItem
          v-for="tag in componentField.modelValue"
          :key="tag"
          :value="tag"
        >
          <TagsInputItemText />
          <TagsInputItemDelete />
        </TagsInputItem>
        <TagsInputInput placeholder="Add skill..." />
      </TagsInput>
    </FormControl>
    <FormDescription>Press Enter to add a skill.</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```
