---
title: "Popover"
description: "Click-triggered floating content — PopoverContent props: side, sideOffset, align, alignOffset, avoidCollisions, collisionPadding. Positioning and programmatic control."
tags: [popover, floating, PopoverContent, PopoverTrigger, positioning]
---

## Popover

A floating panel anchored to a trigger element, opened on click.

### Sub-components

| Component | Purpose |
|---|---|
| `Popover` | Root — manages open/close state |
| `PopoverTrigger` | Element that toggles the popover |
| `PopoverContent` | The floating panel |
| `PopoverAnchor` | Optional custom anchor point (instead of trigger) |

### Props

**Popover (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |
| `modal` | `boolean` | `false` | When `true`, traps focus inside popover |

**PopoverContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Preferred side relative to trigger |
| `sideOffset` | `number` | `4` | Distance from trigger in pixels |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment relative to trigger |
| `alignOffset` | `number` | `0` | Alignment offset in pixels |
| `avoidCollisions` | `boolean` | `true` | Flip/shift to stay in viewport |
| `collisionPadding` | `number` | `0` | Padding from viewport edge |
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes |

**PopoverTrigger**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes |

### Example: Basic Popover

```vue
<script setup lang="ts">
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="outline">Open popover</Button>
    </PopoverTrigger>
    <PopoverContent class="w-80">
      <div class="grid gap-4">
        <div class="space-y-2">
          <h4 class="font-medium leading-none">Dimensions</h4>
          <p class="text-sm text-muted-foreground">
            Set the dimensions for the layer.
          </p>
        </div>
        <div class="grid gap-2">
          <div class="grid grid-cols-3 items-center gap-4">
            <label for="width">Width</label>
            <input id="width" value="100%" class="col-span-2 h-8" />
          </div>
          <div class="grid grid-cols-3 items-center gap-4">
            <label for="height">Height</label>
            <input id="height" value="25px" class="col-span-2 h-8" />
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
```

### Example: Popover with Custom Positioning

```vue
<script setup lang="ts">
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
</script>

<template>
  <!-- Top-aligned, offset from trigger -->
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="outline">Info</Button>
    </PopoverTrigger>
    <PopoverContent side="top" align="start" :side-offset="8" class="w-64">
      <p class="text-sm">This popover appears above and aligned to the start.</p>
    </PopoverContent>
  </Popover>
</template>
```

### Example: Programmatic Popover

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'

const open = ref(false)

function togglePopover() {
  open.value = !open.value
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button variant="outline" @click="togglePopover">
        {{ open ? 'Close' : 'Open' }}
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-72">
      <p class="text-sm">Controlled popover content.</p>
      <Button size="sm" class="mt-2" @click="open = false">Done</Button>
    </PopoverContent>
  </Popover>
</template>
```

### Important Notes

- Popover auto-flips when it would overflow the viewport (via `avoidCollisions`).
- For date pickers, color pickers, and similar widgets, Popover is the correct wrapper.
- Use `PopoverAnchor` if you need the popover positioned relative to a different element than the trigger.

---
