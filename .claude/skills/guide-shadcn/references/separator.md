---
title: "Separator"
description: "Visual divider with horizontal/vertical orientation and decorative mode for accessibility control"
tags: [separator, divider, horizontal, vertical, decorative]
---

## Separator

A visual divider between content sections. Renders an accessible `<hr>`-equivalent using Reka UI's Separator primitive.

**Import:** `import { Separator } from '@/components/ui/separator'`

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Direction of the separator line |
| `decorative` | `boolean` | `false` | When `true`, the separator is purely visual and hidden from assistive technology (removes `role="separator"`) |
| `class` | `string` | — | Additional CSS classes |
| `as` | `string \| Component` | `'div'` | HTML element to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### Example — horizontal separator:

```vue
<script setup lang="ts">
import { Separator } from '@/components/ui/separator'
</script>

<template>
  <div>
    <div class="space-y-1">
      <h4 class="text-sm font-medium leading-none">Radix Primitives</h4>
      <p class="text-sm text-muted-foreground">
        An open-source UI component library.
      </p>
    </div>
    <Separator class="my-4" />
    <p class="text-sm text-muted-foreground">
      Content below the separator.
    </p>
  </div>
</template>
```

### Example — vertical separator in inline layout:

```vue
<script setup lang="ts">
import { Separator } from '@/components/ui/separator'
</script>

<template>
  <div class="flex h-5 items-center space-x-4 text-sm">
    <div>Blog</div>
    <Separator orientation="vertical" />
    <div>Docs</div>
    <Separator orientation="vertical" />
    <div>Source</div>
  </div>
</template>
```

### Example — decorative separator with custom styling:

```vue
<script setup lang="ts">
import { Separator } from '@/components/ui/separator'
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-lg font-semibold">Section Title</h2>
    <Separator decorative class="bg-primary/50" />
    <p>This separator is decorative and hidden from screen readers.</p>
  </div>
</template>
```
