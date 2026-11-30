---
title: "Resizable"
description: "Resizable panel layout — ResizablePanelGroup + ResizablePanel + ResizableHandle. Direction: horizontal/vertical. autoSaveId for persistent layout. defaultSize, minSize, maxSize."
tags: [resizable, panel, ResizablePanelGroup, ResizableHandle, split-view]
---

## Resizable

A group of panels that can be resized by dragging handles between them. Built on top of `vue-resizable-panels`.

**Sub-components:** `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle`

### ResizablePanelGroup Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `direction` | `'horizontal' \| 'vertical'` | — (required) | Layout direction of the panels |
| `id` | `string` | — | Unique ID for persisting layout |
| `auto-save-id` | `string` | — | ID for auto-saving layout to localStorage |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

### ResizablePanel Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `default-size` | `number` | — | Default size in percentage (0-100) |
| `min-size` | `number` | `10` | Minimum panel size as percentage |
| `max-size` | `number` | `90` | Maximum panel size as percentage |
| `collapsible` | `boolean` | `false` | Whether the panel can be collapsed to zero size |
| `collapsed-size` | `number` | `0` | Size when collapsed (percentage) |
| `collapsedSize` | `number` | `0` | Alias for `collapsed-size` |
| `id` | `string` | — | Unique panel identifier |
| `order` | `number` | — | Panel order within the group |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

### ResizableHandle Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `with-handle` | `boolean` | `false` | Show a visible drag handle icon |
| `disabled` | `boolean` | `false` | Disables resizing via this handle |
| `id` | `string` | — | Unique handle identifier |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

**Example 1 — Horizontal resizable panels:**
```vue
<script setup lang="ts">
import {
  ResizableHandle, ResizablePanel, ResizablePanelGroup,
} from '@/components/ui/resizable'
</script>

<template>
  <ResizablePanelGroup direction="horizontal" class="min-h-[200px] max-w-md rounded-lg border">
    <ResizablePanel :default-size="50">
      <div class="flex h-full items-center justify-center p-6">
        <span class="font-semibold">Panel One</span>
      </div>
    </ResizablePanel>
    <ResizableHandle with-handle />
    <ResizablePanel :default-size="50">
      <div class="flex h-full items-center justify-center p-6">
        <span class="font-semibold">Panel Two</span>
      </div>
    </ResizablePanel>
  </ResizablePanelGroup>
</template>
```

**Example 2 — Vertical layout:**
```vue
<script setup lang="ts">
import {
  ResizableHandle, ResizablePanel, ResizablePanelGroup,
} from '@/components/ui/resizable'
</script>

<template>
  <ResizablePanelGroup direction="vertical" class="min-h-[400px] max-w-md rounded-lg border">
    <ResizablePanel :default-size="30" :min-size="20">
      <div class="flex h-full items-center justify-center p-6">
        <span class="font-semibold">Header</span>
      </div>
    </ResizablePanel>
    <ResizableHandle />
    <ResizablePanel :default-size="70">
      <div class="flex h-full items-center justify-center p-6">
        <span class="font-semibold">Content</span>
      </div>
    </ResizablePanel>
  </ResizablePanelGroup>
</template>
```

**Example 3 — Nested panels (horizontal inside vertical):**
```vue
<script setup lang="ts">
import {
  ResizableHandle, ResizablePanel, ResizablePanelGroup,
} from '@/components/ui/resizable'
</script>

<template>
  <ResizablePanelGroup direction="vertical" class="min-h-[400px] rounded-lg border">
    <ResizablePanel :default-size="25">
      <div class="flex h-full items-center justify-center p-6">
        <span class="font-semibold">Top</span>
      </div>
    </ResizablePanel>
    <ResizableHandle with-handle />
    <ResizablePanel :default-size="75">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel :default-size="50" :min-size="30">
          <div class="flex h-full items-center justify-center p-6">
            <span class="font-semibold">Left</span>
          </div>
        </ResizablePanel>
        <ResizableHandle with-handle />
        <ResizablePanel :default-size="50" :min-size="30">
          <div class="flex h-full items-center justify-center p-6">
            <span class="font-semibold">Right</span>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  </ResizablePanelGroup>
</template>
```

> **Note:** Use `auto-save-id` on `ResizablePanelGroup` to persist the user's layout in localStorage. Use `with-handle` on `ResizableHandle` to show a visible drag grip.

---
