---
title: "AspectRatio"
description: "Fixed aspect ratio container — wraps content in a specified ratio (16/9, 4/3, 1/1). Uses padding-bottom technique."
tags: [aspect-ratio, ratio, responsive, image]
---

## AspectRatio

Displays content within a desired ratio (e.g. 16/9 for video, 1/1 for square). Prevents layout shift by reserving the correct amount of space.

**Sub-components:** `AspectRatio`

### AspectRatio Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `ratio` | `number` | `1` | The desired width-to-height ratio (e.g. `16/9`, `4/3`, `1`) |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

**Example 1 — 16:9 image container:**
```vue
<script setup lang="ts">
import { AspectRatio } from '@/components/ui/aspect-ratio'
</script>

<template>
  <div class="w-[450px] overflow-hidden rounded-md">
    <AspectRatio :ratio="16 / 9">
      <img
        src="https://images.unsplash.com/photo-example"
        alt="Landscape"
        class="h-full w-full object-cover"
      />
    </AspectRatio>
  </div>
</template>
```

**Example 2 — Square aspect ratio (1:1):**
```vue
<script setup lang="ts">
import { AspectRatio } from '@/components/ui/aspect-ratio'
</script>

<template>
  <div class="w-[200px]">
    <AspectRatio :ratio="1">
      <div class="flex h-full w-full items-center justify-center rounded-md bg-muted">
        <span class="text-sm text-muted-foreground">1:1</span>
      </div>
    </AspectRatio>
  </div>
</template>
```

**Example 3 — 4:3 video embed:**
```vue
<script setup lang="ts">
import { AspectRatio } from '@/components/ui/aspect-ratio'
</script>

<template>
  <div class="w-full max-w-[600px]">
    <AspectRatio :ratio="4 / 3">
      <iframe
        src="https://www.youtube.com/embed/example"
        title="Video"
        class="h-full w-full rounded-md"
        allowfullscreen
      />
    </AspectRatio>
  </div>
</template>
```

> **Note:** The `ratio` prop accepts any number. Common values: `16/9` (widescreen), `4/3` (classic), `1` (square), `21/9` (ultrawide). The child content should use `h-full w-full` and `object-cover` (for images) to fill the container.
