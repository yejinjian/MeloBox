---
title: "Drawer"
description: "Mobile-friendly slide-over panel (Vaul Vue) — props: shouldScaleBackground, direction, dismissible, snapPoints. Responsive Dialog/Drawer pattern with useMediaQuery."
tags: [drawer, mobile, vaul, snapPoints, responsive]
---

## Drawer

A mobile-friendly slide-over panel, built on Vaul Vue. Slides up from the bottom by default with a drag-to-dismiss gesture.

### Sub-components

| Component | Purpose |
|---|---|
| `Drawer` | Root — manages open/close state |
| `DrawerTrigger` | Element that opens the drawer |
| `DrawerContent` | The sliding panel |
| `DrawerHeader` | Layout wrapper for title + description |
| `DrawerTitle` | Accessible title (required) |
| `DrawerDescription` | Accessible description |
| `DrawerFooter` | Layout wrapper for action buttons |
| `DrawerClose` | Closes the drawer when clicked |
| `DrawerOverlay` | Backdrop overlay |

### Props

**Drawer (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controlled open state |
| `shouldScaleBackground` | `boolean` | `false` | Scale background when open (requires `vaul-drawer-wrapper` attr on root) |
| `direction` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Direction the drawer slides from |
| `dismissible` | `boolean` | `true` | Allow dismissing by clicking outside or dragging |
| `snapPoints` | `number[]` | — | Snap points for drag gesture (e.g., `[0.5, 1]`) |

**DrawerContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Additional CSS classes |

**DrawerTrigger / DrawerClose**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes |

### Example: Basic Bottom Drawer

```vue
<script setup lang="ts">
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Drawer>
    <DrawerTrigger as-child>
      <Button variant="outline">Open Drawer</Button>
    </DrawerTrigger>
    <DrawerContent>
      <div class="mx-auto w-full max-w-sm">
        <DrawerHeader>
          <DrawerTitle>Move Goal</DrawerTitle>
          <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        </DrawerHeader>
        <div class="p-4">
          <p>Drawer body content here.</p>
        </div>
        <DrawerFooter>
          <Button>Submit</Button>
          <DrawerClose as-child>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </div>
    </DrawerContent>
  </Drawer>
</template>
```

### Example: Responsive Dialog (Desktop Dialog / Mobile Drawer)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'

const open = ref(false)
const isDesktop = useMediaQuery('(min-width: 768px)')
</script>

<template>
  <!-- Desktop: Dialog -->
  <Dialog v-if="isDesktop" v-model:open="open">
    <DialogTrigger as-child>
      <Button variant="outline">Edit Profile</Button>
    </DialogTrigger>
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>
          Make changes to your profile here.
        </DialogDescription>
      </DialogHeader>
      <div class="py-4">
        <!-- form content -->
      </div>
    </DialogContent>
  </Dialog>

  <!-- Mobile: Drawer -->
  <Drawer v-else v-model:open="open">
    <DrawerTrigger as-child>
      <Button variant="outline">Edit Profile</Button>
    </DrawerTrigger>
    <DrawerContent>
      <DrawerHeader class="text-left">
        <DrawerTitle>Edit profile</DrawerTitle>
        <DrawerDescription>
          Make changes to your profile here.
        </DrawerDescription>
      </DrawerHeader>
      <div class="px-4">
        <!-- same form content -->
      </div>
      <DrawerFooter class="pt-2">
        <DrawerClose as-child>
          <Button variant="outline">Cancel</Button>
        </DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</template>
```

### Example: Scale Background Effect

To enable the background zoom/scale effect when the drawer opens, add the `vaul-drawer-wrapper` attribute to your app root element:

```html
<!-- index.html -->
<body>
  <div id="app" vaul-drawer-wrapper></div>
</body>
```

```vue
<script setup lang="ts">
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Drawer :should-scale-background="true">
    <DrawerTrigger as-child>
      <Button>Open with Scale</Button>
    </DrawerTrigger>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Scaled Background</DrawerTitle>
        <DrawerDescription>The background zooms out behind this drawer.</DrawerDescription>
      </DrawerHeader>
    </DrawerContent>
  </Drawer>
</template>
```

### Important Notes

- Drawer is built on **Vaul Vue**, not Reka UI. It behaves differently from Sheet.
- Use `Drawer` for mobile-first UIs. Use `Sheet` for desktop side panels.
- The drag handle indicator is included in the default `DrawerContent` styling.
- Combine with `useMediaQuery` from `@vueuse/core` for responsive Dialog/Drawer patterns.

---
