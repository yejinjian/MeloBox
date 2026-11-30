---
title: "Skeleton"
description: "Placeholder loading animation shaped entirely via Tailwind CSS classes for mirroring real content layouts"
tags: [skeleton, loading, placeholder, animation, tailwind]
---

## Skeleton

A placeholder loading animation. Has no component props — shape and size are controlled entirely via Tailwind CSS classes. Use to build loading skeletons that mirror your real content layout.

**Import:** `import { Skeleton } from '@/components/ui/skeleton'`

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Tailwind classes to control shape, width, and height |
| `as` | `string \| Component` | `'div'` | HTML element to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### Shape control (via Tailwind classes)

| Class pattern | Result |
|---|---|
| `rounded-full` | Circle or pill shape (for avatars) |
| `rounded-md` / `rounded-lg` | Rounded rectangle (for cards, images) |
| `h-4 w-[250px]` | Text line placeholder |
| `h-12 w-12` | Square/icon placeholder |

### Example — user card skeleton:

```vue
<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
</script>

<template>
  <div class="flex items-center space-x-4">
    <Skeleton class="h-12 w-12 rounded-full" />
    <div class="space-y-2">
      <Skeleton class="h-4 w-[250px]" />
      <Skeleton class="h-4 w-[200px]" />
    </div>
  </div>
</template>
```

### Example — card skeleton:

```vue
<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
</script>

<template>
  <div class="flex flex-col space-y-3">
    <Skeleton class="h-[125px] w-[250px] rounded-xl" />
    <div class="space-y-2">
      <Skeleton class="h-4 w-[250px]" />
      <Skeleton class="h-4 w-[200px]" />
    </div>
  </div>
</template>
```

### Example — full page skeleton with real layout mirroring:

```vue
<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
    <Card v-for="i in 3" :key="i">
      <CardHeader>
        <Skeleton class="h-5 w-3/4" />
        <Skeleton class="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <Skeleton class="h-[100px] w-full rounded-md" />
        <div class="mt-3 space-y-2">
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-4/5" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>
```
