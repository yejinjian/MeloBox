---
title: "Alert"
description: "Callout component with default and destructive variants, icon support, and dismissible pattern"
tags: [alert, callout, message, destructive, icon, dismissible]
---

## Alert

A callout component for displaying important messages. Supports an optional icon, title, and description. Built from multiple sub-components.

**Import:**
```ts
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
```

### Sub-components

| Component | Description |
|---|---|
| `Alert` | Root container with border and padding. Accepts `variant` prop. |
| `AlertTitle` | Bold heading text for the alert. |
| `AlertDescription` | Body text content of the alert. |

### Props — Alert

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'destructive'` | `'default'` | Visual style variant |
| `class` | `string` | — | Additional CSS classes |

### Variants

| Variant | Description |
|---|---|
| `default` | Standard callout with foreground border and text |
| `destructive` | Red/danger styling for errors or critical warnings |

### Slots

| Slot | Description |
|---|---|
| `default` | Alert content (should contain `AlertTitle` and/or `AlertDescription`, optionally an icon) |

### Example — default and destructive:

```vue
<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
</script>

<template>
  <div class="grid gap-4">
    <Alert>
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>
        You can add components to your app using the CLI.
      </AlertDescription>
    </Alert>

    <Alert variant="destructive">
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        Your session has expired. Please log in again.
      </AlertDescription>
    </Alert>
  </div>
</template>
```

### Example — alert with icon:

```vue
<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Terminal, AlertCircle } from 'lucide-vue-next'
</script>

<template>
  <div class="grid gap-4">
    <Alert>
      <Terminal class="h-4 w-4" />
      <AlertTitle>Tip</AlertTitle>
      <AlertDescription>
        Run <code>npx shadcn-vue@latest add button</code> to add the Button component.
      </AlertDescription>
    </Alert>

    <Alert variant="destructive">
      <AlertCircle class="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        Something went wrong. Please try again later.
      </AlertDescription>
    </Alert>
  </div>
</template>
```

### Example — dismissible alert:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-vue-next'

const isVisible = ref(true)
</script>

<template>
  <Alert v-if="isVisible" class="relative">
    <AlertTitle>New update available</AlertTitle>
    <AlertDescription>
      Version 2.0 is now available with new features.
    </AlertDescription>
    <Button
      variant="ghost"
      size="icon"
      class="absolute right-2 top-2 h-6 w-6"
      @click="isVisible = false"
    >
      <X class="h-4 w-4" />
    </Button>
  </Alert>
</template>
```
