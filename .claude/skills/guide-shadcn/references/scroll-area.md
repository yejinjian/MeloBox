---
title: "ScrollArea"
description: "Custom scrollbar container — ScrollArea + ScrollBar. Orientation: vertical/horizontal. Tailwind classes for size constraints."
tags: [scroll-area, scrollbar, ScrollBar, overflow]
---

## ScrollArea

A custom scrollbar area. By default renders a vertical scrollbar. Use `<ScrollBar orientation="horizontal" />` for horizontal scrolling.

**Sub-components:** `ScrollArea`, `ScrollBar`

### ScrollArea Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |
| `type` | `'auto' \| 'always' \| 'scroll' \| 'hover'` | `'hover'` | Scrollbar visibility behavior |
| `dir` | `'ltr' \| 'rtl'` | — | Reading direction |
| `scroll-hide-delay` | `number` | `600` | Delay in ms before hiding scrollbar after scrolling stops (for `type="scroll"`) |

### ScrollBar Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Scrollbar axis direction |
| `force-mount` | `boolean` | `false` | Force mount the scrollbar regardless of scroll state |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

**Example 1 — Vertical scroll area:**
```vue
<script setup lang="ts">
import { ScrollArea } from '@/components/ui/scroll-area'
</script>

<template>
  <ScrollArea class="h-[200px] w-[350px] rounded-md border p-4">
    <div v-for="i in 50" :key="i" class="py-1 text-sm">
      Item {{ i }}
    </div>
  </ScrollArea>
</template>
```

**Example 2 — Horizontal scroll area:**
```vue
<script setup lang="ts">
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
</script>

<template>
  <ScrollArea class="w-96 whitespace-nowrap rounded-md border">
    <div class="flex w-max space-x-4 p-4">
      <div v-for="i in 20" :key="i" class="shrink-0 w-[150px] h-[200px] rounded-md bg-muted flex items-center justify-center">
        Card {{ i }}
      </div>
    </div>
    <ScrollBar orientation="horizontal" />
  </ScrollArea>
</template>
```

**Example 3 — Both scrollbars with always-visible policy:**
```vue
<script setup lang="ts">
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
</script>

<template>
  <ScrollArea type="always" class="h-[300px] w-[400px] rounded-md border p-4">
    <div class="w-[800px]">
      <p v-for="i in 30" :key="i" class="mb-4">
        This is a wide and tall content block number {{ i }}. It overflows both axes.
      </p>
    </div>
    <ScrollBar orientation="vertical" />
    <ScrollBar orientation="horizontal" />
  </ScrollArea>
</template>
```

---
