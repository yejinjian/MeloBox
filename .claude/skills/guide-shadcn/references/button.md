---
title: "Button"
description: "Button component with 6 variants, 5 sizes, as-child polymorphic rendering, disabled and loading states"
tags: [button, variants, sizes, loading, disabled, as-child]
---

## Button

Renders a `<button>` element by default. Supports polymorphic rendering via `as-child`.

**Import:** `import { Button } from '@/components/ui/button'`

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'secondary' \| 'destructive' \| 'outline' \| 'ghost' \| 'link'` | `'default'` | Visual style variant |
| `size` | `'default' \| 'xs' \| 'sm' \| 'lg' \| 'icon'` | `'default'` | Button size |
| `as` | `string \| Component` | `'button'` | HTML element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto the child element instead of rendering a wrapper |
| `disabled` | `boolean` | `false` | Disables the button |

### Variants

| Variant | Description |
|---|---|
| `default` | Primary filled button with brand color |
| `secondary` | Muted/secondary background |
| `destructive` | Red/danger styling for destructive actions |
| `outline` | Border only, transparent background |
| `ghost` | No background, subtle hover |
| `link` | Styled as an inline link with underline on hover |

### Sizes

| Size | Description |
|---|---|
| `default` | Standard height (`h-10 px-4 py-2`) |
| `xs` | Extra small (`h-7 px-2 text-xs`) |
| `sm` | Small (`h-9 px-3`) |
| `lg` | Large (`h-11 px-8`) |
| `icon` | Square icon button (`h-10 w-10`) |

### Slot

| Slot | Description |
|---|---|
| `default` | Button content (text, icons, or any elements) |

### Example — all variants:

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button>Default</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="destructive">Destructive</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="link">Link</Button>
  </div>
</template>
```

### Example — sizes:

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="flex items-center gap-2">
    <Button size="xs">Extra Small</Button>
    <Button size="sm">Small</Button>
    <Button size="default">Default</Button>
    <Button size="lg">Large</Button>
    <Button size="icon" aria-label="Settings">
      <SettingsIcon class="h-4 w-4" />
    </Button>
  </div>
</template>
```

### Example — disabled, loading, and as-child:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-vue-next'

const isLoading = ref(false)
</script>

<template>
  <!-- Disabled -->
  <Button disabled>Disabled</Button>

  <!-- Loading state -->
  <Button :disabled="isLoading">
    <Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
    {{ isLoading ? 'Please wait' : 'Submit' }}
  </Button>

  <!-- As child — renders <a> with button styles -->
  <Button as-child>
    <a href="/dashboard">Go to Dashboard</a>
  </Button>

  <!-- As child — with RouterLink -->
  <Button as-child>
    <RouterLink to="/settings">Settings</RouterLink>
  </Button>
</template>
```
