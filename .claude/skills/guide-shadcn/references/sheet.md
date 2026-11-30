---
title: "Sheet"
description: "Side panel overlay — sub-components with side prop (top/bottom/left/right). Custom width via Tailwind classes. Programmatic control via v-model:open."
tags: [sheet, side-panel, drawer, SheetContent, SheetTrigger]
---

## Sheet

A side panel that slides in from the edge of the screen. Extends Dialog component behavior.

### Sub-components

| Component | Purpose |
|---|---|
| `Sheet` | Root — manages open/close state |
| `SheetTrigger` | Element that opens the sheet |
| `SheetContent` | The sliding panel |
| `SheetHeader` | Layout wrapper for title + description |
| `SheetTitle` | Accessible title (required) |
| `SheetDescription` | Accessible description |
| `SheetFooter` | Layout wrapper for action buttons |
| `SheetClose` | Closes the sheet when clicked |

### Props

**Sheet (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |
| `modal` | `boolean` | `true` | Trap focus and show backdrop |

**SheetContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'right'` | Edge the sheet slides in from |
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes (use to control width/height) |

**SheetTrigger / SheetClose**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes |

### Example: Basic Side Panel

```vue
<script setup lang="ts">
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Sheet>
    <SheetTrigger as-child>
      <Button variant="outline">Open Settings</Button>
    </SheetTrigger>
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Settings</SheetTitle>
        <SheetDescription>Configure your application preferences.</SheetDescription>
      </SheetHeader>
      <div class="grid gap-4 py-4">
        <!-- settings form fields -->
      </div>
      <SheetFooter>
        <SheetClose as-child>
          <Button type="submit">Save changes</Button>
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
```

### Example: Sheet from Left with Custom Width

```vue
<script setup lang="ts">
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Sheet>
    <SheetTrigger as-child>
      <Button variant="outline">Navigation</Button>
    </SheetTrigger>
    <SheetContent side="left" class="w-[400px] sm:w-[540px]">
      <SheetHeader>
        <SheetTitle>Navigation</SheetTitle>
        <SheetDescription>Browse application sections.</SheetDescription>
      </SheetHeader>
      <nav class="grid gap-2 py-4">
        <a href="/dashboard" class="block p-2 rounded hover:bg-accent">Dashboard</a>
        <a href="/settings" class="block p-2 rounded hover:bg-accent">Settings</a>
        <a href="/profile" class="block p-2 rounded hover:bg-accent">Profile</a>
      </nav>
    </SheetContent>
  </Sheet>
</template>
```

### Example: Programmatic Sheet

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'

const open = ref(false)
const selectedItem = ref<{ id: number; name: string } | null>(null)

function viewDetails(item: { id: number; name: string }) {
  selectedItem.value = item
  open.value = true
}
</script>

<template>
  <Button @click="viewDetails({ id: 1, name: 'Item 1' })">View Details</Button>

  <Sheet v-model:open="open">
    <SheetContent>
      <SheetHeader>
        <SheetTitle>{{ selectedItem?.name }}</SheetTitle>
        <SheetDescription>Item details</SheetDescription>
      </SheetHeader>
      <div class="py-4">
        <p>ID: {{ selectedItem?.id }}</p>
        <p>Name: {{ selectedItem?.name }}</p>
      </div>
    </SheetContent>
  </Sheet>
</template>
```

### Important Notes

- Control width with Tailwind classes on `SheetContent`: `class="w-[400px] sm:w-[540px]"`.
- For `side="top"` or `side="bottom"`, control height instead of width.
- `SheetTitle` is required for accessibility even if visually hidden.

---
