---
title: "Accordion"
description: "Vertically stacked interactive headings — type single/multiple, collapsible, disabled. Sub-components: Accordion, AccordionItem, AccordionTrigger, AccordionContent. Full props tables."
tags: [accordion, collapsible, AccordionItem, AccordionTrigger]
---

## Accordion

A vertically stacked set of interactive headings that each reveal a section of content.

**Sub-components:** `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`

### Accordion (Root) Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `'single' \| 'multiple'` | — (required) | Whether one or multiple items can be open at the same time |
| `collapsible` | `boolean` | `false` | When `type="single"`, allows closing the open item by clicking its trigger again |
| `default-value` | `string \| string[]` | — | The value(s) of the item(s) to expand by default |
| `model-value` | `string \| string[]` | — | Controlled open state |
| `disabled` | `boolean` | `false` | Disables all items |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | Reading direction |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Orientation of the accordion |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element instead of rendering a wrapper |

### AccordionItem Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — (required) | Unique identifier for the item |
| `disabled` | `boolean` | `false` | Disables this item |

### AccordionTrigger Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'button'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### AccordionContent Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

**Example 1 — Single collapsible accordion:**
```vue
<script setup lang="ts">
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion'
</script>

<template>
  <Accordion type="single" collapsible default-value="item-1">
    <AccordionItem value="item-1">
      <AccordionTrigger>Is it accessible?</AccordionTrigger>
      <AccordionContent>Yes. It adheres to the WAI-ARIA design pattern.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="item-2">
      <AccordionTrigger>Is it styled?</AccordionTrigger>
      <AccordionContent>Yes. Default styles via Tailwind CSS.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="item-3">
      <AccordionTrigger>Is it animated?</AccordionTrigger>
      <AccordionContent>Yes. Animated with CSS transitions by default.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
```

**Example 2 — Multiple items open at once:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion'

const openItems = ref(['item-1', 'item-3'])
</script>

<template>
  <Accordion type="multiple" v-model="openItems">
    <AccordionItem value="item-1">
      <AccordionTrigger>Section A</AccordionTrigger>
      <AccordionContent>Content for section A.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="item-2">
      <AccordionTrigger>Section B</AccordionTrigger>
      <AccordionContent>Content for section B.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="item-3">
      <AccordionTrigger>Section C</AccordionTrigger>
      <AccordionContent>Content for section C.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
```

**Example 3 — Disabled item:**
```vue
<template>
  <Accordion type="single" collapsible>
    <AccordionItem value="item-1">
      <AccordionTrigger>Available</AccordionTrigger>
      <AccordionContent>This item can be toggled.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="item-2" disabled>
      <AccordionTrigger>Unavailable</AccordionTrigger>
      <AccordionContent>This content is hidden because the item is disabled.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
```

> **Note:** When `type="single"`, set `collapsible` to allow the user to close the open item. Without it, one item will always remain open.

---
