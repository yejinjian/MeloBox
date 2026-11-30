---
title: "Tooltip"
description: "Hover hint — requires TooltipProvider wrapper in App.vue/layout. Props: delayDuration, skipDelayDuration, disableHoverableContent, disableClosingTrigger."
tags: [tooltip, hover, TooltipProvider, TooltipContent, TooltipTrigger]
---

## Tooltip

A small text hint that appears on hover. Requires a `TooltipProvider` ancestor.

### Sub-components

| Component | Purpose |
|---|---|
| `TooltipProvider` | Context provider — wrap once at app/layout level |
| `Tooltip` | Root — manages open/close state for a single tooltip |
| `TooltipTrigger` | Element that shows tooltip on hover |
| `TooltipContent` | The floating tooltip panel |

### Props

**TooltipProvider**

| Prop | Type | Default | Description |
|---|---|---|---|
| `delayDuration` | `number` | `700` | Milliseconds before tooltip appears |
| `skipDelayDuration` | `number` | `300` | Time window for instant show when moving between tooltips |
| `disableHoverableContent` | `boolean` | `false` | Prevent hovering over tooltip content from keeping it open |
| `disableClosingTrigger` | `boolean` | `false` | Prevent closing when trigger is clicked |

**Tooltip (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |
| `delayDuration` | `number` | — | Override provider delay for this tooltip |

**TooltipContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'top'` | Preferred side |
| `sideOffset` | `number` | `4` | Distance from trigger in pixels |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment relative to trigger |
| `alignOffset` | `number` | `0` | Alignment offset in pixels |
| `avoidCollisions` | `boolean` | `true` | Flip/shift to stay in viewport |
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes |

**TooltipTrigger**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes |

### Setup: TooltipProvider in Layout

Place `TooltipProvider` once at the app root so all tooltips share the same delay settings:

```vue
<!-- App.vue or layout component -->
<script setup lang="ts">
import { TooltipProvider } from '@/components/ui/tooltip'
</script>

<template>
  <TooltipProvider :delay-duration="400">
    <RouterView />
  </TooltipProvider>
</template>
```

### Example: Basic Tooltip

```vue
<script setup lang="ts">
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button variant="ghost" size="icon">
        <span class="sr-only">Help</span>
        ?
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>Click for more information</p>
    </TooltipContent>
  </Tooltip>
</template>
```

### Example: Tooltip with Custom Side and Delay

```vue
<script setup lang="ts">
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Tooltip :delay-duration="0">
    <TooltipTrigger as-child>
      <Button variant="outline">Instant tooltip</Button>
    </TooltipTrigger>
    <TooltipContent side="right" :side-offset="8">
      <p>This appears instantly on the right</p>
    </TooltipContent>
  </Tooltip>
</template>
```

### Important Notes

- `TooltipProvider` is **required**. Without it, tooltips will not render. Place it once in your app root or layout.
- Tooltips are hover-only. For click-triggered floating content, use `Popover`.
- The trigger element must be focusable for keyboard accessibility. Use `as-child` with a `Button` or add `tabindex="0"`.
- Do not put interactive content (buttons, links) inside `TooltipContent`. Use `Popover` or `HoverCard` instead.

---
