---
title: "Badge"
description: "Inline status indicator with 4 variants (default, secondary, destructive, outline) and icon support"
tags: [badge, status, label, variants, inline]
---

## Badge

An inline status indicator or label. Rendered as a `<div>` by default.

**Import:** `import { Badge } from '@/components/ui/badge'`

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'secondary' \| 'destructive' \| 'outline'` | `'default'` | Visual style variant |
| `class` | `string` | — | Additional CSS classes to merge |

### Variants

| Variant | Description |
|---|---|
| `default` | Primary background color with contrasting text |
| `secondary` | Muted/secondary background |
| `destructive` | Red/danger background for error or warning states |
| `outline` | Border only, no background fill |

### Slot

| Slot | Description |
|---|---|
| `default` | Badge label content (text, icons, or both) |

### Example — all variants:

```vue
<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
</script>

<template>
  <div class="flex gap-2">
    <Badge>Default</Badge>
    <Badge variant="secondary">Secondary</Badge>
    <Badge variant="destructive">Destructive</Badge>
    <Badge variant="outline">Outline</Badge>
  </div>
</template>
```

### Example — badges with icons and in context:

```vue
<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, Clock } from 'lucide-vue-next'
</script>

<template>
  <!-- Status badges with icons -->
  <Badge class="gap-1">
    <CheckCircle class="h-3 w-3" />
    Active
  </Badge>

  <Badge variant="destructive" class="gap-1">
    <XCircle class="h-3 w-3" />
    Failed
  </Badge>

  <Badge variant="secondary" class="gap-1">
    <Clock class="h-3 w-3" />
    Pending
  </Badge>

  <!-- Badge as a link -->
  <Badge as-child>
    <a href="/changelog">v1.0.3</a>
  </Badge>
</template>
```
