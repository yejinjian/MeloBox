---
title: "Toggle"
description: "Toggle button and toggle group — Toggle: variant default/outline, size default/sm/lg, v-model:pressed. ToggleGroup: type single/multiple. ToggleGroupItem with value."
tags: [toggle, toggle-group, ToggleGroupItem, pressed]
---

## Toggle

A two-state button that can be toggled on or off.

**Sub-components:** `Toggle`

### Toggle Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `pressed` | `boolean` | — | Controlled pressed state |
| `default-pressed` | `boolean` | `false` | Default pressed state |
| `variant` | `'default' \| 'outline'` | `'default'` | Visual variant |
| `size` | `'default' \| 'sm' \| 'lg'` | `'default'` | Size of the toggle |
| `disabled` | `boolean` | `false` | Disables the toggle |
| `as` | `AsTag \| Component` | `'button'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:pressed` | `boolean` | Emitted when pressed state changes |

**Example 1 — Basic toggle:**
```vue
<script setup lang="ts">
import { Toggle } from '@/components/ui/toggle'
import { Bold } from 'lucide-vue-next'
</script>

<template>
  <Toggle aria-label="Toggle bold">
    <Bold class="h-4 w-4" />
  </Toggle>
</template>
```

**Example 2 — Outline variant with controlled state:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Toggle } from '@/components/ui/toggle'
import { Italic } from 'lucide-vue-next'

const isItalic = ref(false)
</script>

<template>
  <Toggle v-model:pressed="isItalic" variant="outline" size="sm" aria-label="Toggle italic">
    <Italic class="h-4 w-4" />
  </Toggle>
  <p :class="{ italic: isItalic }">This text responds to the toggle.</p>
</template>
```

**Example 3 — Toggle with text and disabled state:**
```vue
<script setup lang="ts">
import { Toggle } from '@/components/ui/toggle'
import { Underline } from 'lucide-vue-next'
</script>

<template>
  <div class="flex gap-2">
    <Toggle variant="outline" size="lg" aria-label="Toggle underline">
      <Underline class="mr-2 h-4 w-4" />
      Underline
    </Toggle>
    <Toggle disabled aria-label="Disabled toggle">
      Disabled
    </Toggle>
  </div>
</template>
```

---

## ToggleGroup

A group of toggle buttons where one or multiple can be active. Ensures consistent styling and manages selection state.

**Sub-components:** `ToggleGroup`, `ToggleGroupItem`

### ToggleGroup Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `'single' \| 'multiple'` | — (required) | Whether one or multiple items can be pressed |
| `model-value` | `string \| string[]` | — | Controlled value(s) |
| `default-value` | `string \| string[]` | — | Default value(s) |
| `variant` | `'default' \| 'outline'` | `'default'` | Visual variant applied to all items |
| `size` | `'default' \| 'sm' \| 'lg'` | `'default'` | Size applied to all items |
| `disabled` | `boolean` | `false` | Disables all items |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout orientation |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | Reading direction |
| `loop` | `boolean` | `true` | Whether keyboard navigation loops |
| `rovingFocus` | `boolean` | `true` | Whether focus follows selection with arrow keys |

### ToggleGroupItem Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — (required) | Unique value for this item |
| `disabled` | `boolean` | `false` | Disables this item |
| `as` | `AsTag \| Component` | `'button'` | Element or component to render as |

**Example 1 — Single selection toggle group:**
```vue
<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AlignLeft, AlignCenter, AlignRight } from 'lucide-vue-next'
</script>

<template>
  <ToggleGroup type="single" default-value="center">
    <ToggleGroupItem value="left" aria-label="Align left">
      <AlignLeft class="h-4 w-4" />
    </ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center">
      <AlignCenter class="h-4 w-4" />
    </ToggleGroupItem>
    <ToggleGroupItem value="right" aria-label="Align right">
      <AlignRight class="h-4 w-4" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
```

**Example 2 — Multiple selection with outline variant:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Bold, Italic, Underline } from 'lucide-vue-next'

const formatting = ref<string[]>(['bold'])
</script>

<template>
  <ToggleGroup type="multiple" v-model="formatting" variant="outline" size="sm">
    <ToggleGroupItem value="bold" aria-label="Toggle bold">
      <Bold class="h-4 w-4" />
    </ToggleGroupItem>
    <ToggleGroupItem value="italic" aria-label="Toggle italic">
      <Italic class="h-4 w-4" />
    </ToggleGroupItem>
    <ToggleGroupItem value="underline" aria-label="Toggle underline">
      <Underline class="h-4 w-4" />
    </ToggleGroupItem>
  </ToggleGroup>
  <p class="mt-2 text-sm text-muted-foreground">Active: {{ formatting.join(', ') || 'none' }}</p>
</template>
```

**Example 3 — Vertical orientation with disabled item:**
```vue
<template>
  <ToggleGroup type="single" orientation="vertical" default-value="option-a">
    <ToggleGroupItem value="option-a">Option A</ToggleGroupItem>
    <ToggleGroupItem value="option-b" disabled>Option B (disabled)</ToggleGroupItem>
    <ToggleGroupItem value="option-c">Option C</ToggleGroupItem>
  </ToggleGroup>
</template>
```

---
