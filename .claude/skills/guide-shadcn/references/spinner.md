---
title: "Spinner"
description: "Loading spinner indicator with size variants. Lightweight alternative to Skeleton for inline loading states."
tags: [spinner, loading, indicator, animation]
---

# Spinner

A simple loading indicator that can be used to show a loading state. Lightweight alternative to Skeleton for inline or button loading states.

**Install:**

```bash
npx shadcn-vue@latest add spinner
```

## Spinner Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | Size of the spinner |
| `class` | `string` | — | Additional CSS classes |

**Import:**

```ts
import { Spinner } from '@/components/ui/spinner'
```

## Example 1 — Basic Spinner

```vue
<script setup lang="ts">
import { Spinner } from '@/components/ui/spinner'
</script>

<template>
  <Spinner />
</template>
```

## Example 2 — Sizes

```vue
<template>
  <div class="flex items-center gap-4">
    <Spinner size="sm" />
    <Spinner size="default" />
    <Spinner size="lg" />
  </div>
</template>
```

## Example 3 — Button Loading State

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const isLoading = ref(false)

async function handleClick() {
  isLoading.value = true
  try {
    await saveData()
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <Button :disabled="isLoading" @click="handleClick">
    <Spinner v-if="isLoading" size="sm" class="mr-2" />
    {{ isLoading ? 'Saving...' : 'Save' }}
  </Button>
</template>
```

## Example 4 — Full Page Loading

```vue
<template>
  <div v-if="isPending" class="flex items-center justify-center min-h-[400px]">
    <div class="flex flex-col items-center gap-2">
      <Spinner size="lg" />
      <p class="text-sm text-muted-foreground">Loading...</p>
    </div>
  </div>
  <div v-else>
    <!-- Content -->
  </div>
</template>
```

## Spinner vs Skeleton

| Use Case | Component |
|---|---|
| Inline loading (buttons, icons) | `Spinner` |
| Content placeholder (cards, lists, tables) | `Skeleton` |
| Full page loading indicator | `Spinner` (centered) |
| Layout-preserving loading state | `Skeleton` (matches content shape) |

---
