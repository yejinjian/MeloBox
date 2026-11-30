---
title: "HoverCard"
description: "Rich hover preview card — openDelay/closeDelay props. User profile preview pattern. Differs from Tooltip: richer content, longer delays, interactive content."
tags: [hover-card, preview, HoverCardContent, HoverCardTrigger]
---

## HoverCard

A rich preview card that appears on hover. Similar to Tooltip but designed for richer content like user profiles or link previews.

### Sub-components

| Component | Purpose |
|---|---|
| `HoverCard` | Root — manages open/close state |
| `HoverCardTrigger` | Element that shows the card on hover |
| `HoverCardContent` | The floating card panel |

### Props

**HoverCard (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |
| `openDelay` | `number` | `700` | Milliseconds before card appears |
| `closeDelay` | `number` | `300` | Milliseconds before card disappears |

**HoverCardContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Preferred side |
| `sideOffset` | `number` | `4` | Distance from trigger in pixels |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment relative to trigger |
| `alignOffset` | `number` | `0` | Alignment offset in pixels |
| `avoidCollisions` | `boolean` | `true` | Flip/shift to stay in viewport |
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes |

**HoverCardTrigger**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes |

### Example: User Profile Preview

```vue
<script setup lang="ts">
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
</script>

<template>
  <HoverCard>
    <HoverCardTrigger as-child>
      <Button variant="link">@username</Button>
    </HoverCardTrigger>
    <HoverCardContent class="w-80">
      <div class="flex justify-between space-x-4">
        <Avatar>
          <AvatarImage src="/avatars/01.png" />
          <AvatarFallback>UN</AvatarFallback>
        </Avatar>
        <div class="space-y-1">
          <h4 class="text-sm font-semibold">@username</h4>
          <p class="text-sm">
            Full-stack developer. Open source enthusiast.
          </p>
          <div class="flex items-center pt-2">
            <span class="text-xs text-muted-foreground">
              Joined December 2021
            </span>
          </div>
        </div>
      </div>
    </HoverCardContent>
  </HoverCard>
</template>
```

### Example: Link Preview

```vue
<script setup lang="ts">
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
</script>

<template>
  <HoverCard :open-delay="200" :close-delay="100">
    <HoverCardTrigger as-child>
      <a href="https://vuejs.org" class="underline text-primary">Vue.js</a>
    </HoverCardTrigger>
    <HoverCardContent class="w-72" side="top">
      <div class="space-y-2">
        <h4 class="text-sm font-semibold">Vue.js</h4>
        <p class="text-xs text-muted-foreground">
          The Progressive JavaScript Framework for building user interfaces.
        </p>
      </div>
    </HoverCardContent>
  </HoverCard>
</template>
```

### Important Notes

- Unlike Tooltip, HoverCard does **not** require a `TooltipProvider`.
- HoverCard content can contain interactive elements (links, buttons).
- Use HoverCard for rich previews. Use Tooltip for simple text hints.

---
