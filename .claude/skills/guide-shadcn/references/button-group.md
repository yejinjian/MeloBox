---
title: "Button Group"
description: "Groups multiple buttons together with connected borders and consistent spacing. Supports horizontal and vertical orientation."
tags: [button-group, button, group, toolbar]
---

# Button Group

Groups multiple buttons together visually, connecting their borders so they appear as a single segmented control.

**Install:**

```bash
npx shadcn-vue@latest add button-group
```

## Sub-components

| Component | Description |
|---|---|
| `ButtonGroup` | Container that groups child buttons |
| `ButtonGroupItem` | Individual button within the group |

## ButtonGroup Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction |
| `size` | `'default' \| 'sm' \| 'lg' \| 'icon'` | `'default'` | Size applied to all items |
| `variant` | `'default' \| 'outline' \| 'secondary' \| 'ghost'` | `'outline'` | Variant applied to all items |
| `class` | `string` | — | Additional CSS classes |

**Import:**

```ts
import { ButtonGroup, ButtonGroupItem } from '@/components/ui/button-group'
```

## Example 1 — Basic Button Group

```vue
<script setup lang="ts">
import { ButtonGroup, ButtonGroupItem } from '@/components/ui/button-group'
</script>

<template>
  <ButtonGroup>
    <ButtonGroupItem>Left</ButtonGroupItem>
    <ButtonGroupItem>Center</ButtonGroupItem>
    <ButtonGroupItem>Right</ButtonGroupItem>
  </ButtonGroup>
</template>
```

## Example 2 — With Icons

```vue
<script setup lang="ts">
import { ButtonGroup, ButtonGroupItem } from '@/components/ui/button-group'
import { AlignLeft, AlignCenter, AlignRight } from 'lucide-vue-next'
</script>

<template>
  <ButtonGroup size="icon">
    <ButtonGroupItem aria-label="Align left">
      <AlignLeft class="h-4 w-4" />
    </ButtonGroupItem>
    <ButtonGroupItem aria-label="Align center">
      <AlignCenter class="h-4 w-4" />
    </ButtonGroupItem>
    <ButtonGroupItem aria-label="Align right">
      <AlignRight class="h-4 w-4" />
    </ButtonGroupItem>
  </ButtonGroup>
</template>
```

## Example 3 — Vertical Orientation

```vue
<template>
  <ButtonGroup orientation="vertical" variant="outline">
    <ButtonGroupItem>Top</ButtonGroupItem>
    <ButtonGroupItem>Middle</ButtonGroupItem>
    <ButtonGroupItem>Bottom</ButtonGroupItem>
  </ButtonGroup>
</template>
```

## Button Group vs Toggle Group

| Component | Use Case |
|---|---|
| `ButtonGroup` | Group of action buttons (no selection state) |
| `ToggleGroup` | Group of toggle buttons with selection state (single/multiple) |

Use `ToggleGroup` when you need to track which button is active. Use `ButtonGroup` when buttons trigger independent actions.

---
