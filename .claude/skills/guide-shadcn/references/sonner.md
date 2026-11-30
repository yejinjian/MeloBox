---
title: "Sonner"
description: "Toast notifications — Toaster 8 props, toast() 12 options. Variants: success/error/warning/info/action/promise. pointer-events-auto fix with Dialog. Toast ID for updates."
tags: [sonner, toast, notifications, Toaster, vue-sonner]
---

## Sonner (Toast Notifications)

Shadcn-vue wraps the `vue-sonner` library. Provides non-intrusive toast notifications with multiple variants.

### Sub-components

| Component | Source | Purpose |
|---|---|---|
| `Toaster` | `@/components/ui/sonner` | Renders toast container — place once in App.vue |
| `toast` | `vue-sonner` | Function to trigger toasts from anywhere |

### Toaster Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `position` | `'top-left' \| 'top-center' \| 'top-right' \| 'bottom-left' \| 'bottom-center' \| 'bottom-right'` | `'bottom-right'` | Toast position |
| `expand` | `boolean` | `false` | Expand toasts by default |
| `richColors` | `boolean` | `false` | Use rich color scheme for success/error/warning/info |
| `closeButton` | `boolean` | `false` | Show close button on all toasts |
| `duration` | `number` | `4000` | Default duration in ms |
| `theme` | `'light' \| 'dark' \| 'system'` | `'system'` | Color theme |
| `visibleToasts` | `number` | `3` | Maximum visible toasts at once |
| `offset` | `string` | `'32px'` | Distance from viewport edge |

### toast() Options

| Option | Type | Default | Description |
|---|---|---|---|
| `description` | `string` | `undefined` | Secondary text below the title |
| `duration` | `number` | `4000` | Duration in ms |
| `icon` | `string \| Component` | `undefined` | Custom icon |
| `action` | `{ label: string, onClick: () => void }` | `undefined` | Action button |
| `cancel` | `{ label: string, onClick: () => void }` | `undefined` | Cancel button |
| `dismissible` | `boolean` | `true` | Allow dismissing by swiping |
| `important` | `boolean` | `false` | Prevents auto-dismiss |
| `id` | `string \| number` | auto | Unique identifier (for deduplication/updating) |
| `onAutoClose` | `() => void` | `undefined` | Callback on auto-close |
| `onDismiss` | `() => void` | `undefined` | Callback on manual dismiss |
| `className` | `string` | `undefined` | Custom CSS class |
| `style` | `CSSProperties` | `undefined` | Inline styles |

### Example 1 — Setup in App.vue

```vue
<!-- App.vue -->
<script setup lang="ts">
import { Toaster } from '@/components/ui/sonner'
</script>

<template>
  <Toaster rich-colors close-button position="bottom-right" />
  <RouterView />
</template>
```

### Example 2 — Toast variants

```vue
<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'

function showDefault() {
  toast('Event has been created', {
    description: 'Sunday, December 03, 2023 at 9:00 AM',
  })
}

function showSuccess() {
  toast.success('Profile updated successfully')
}

function showError() {
  toast.error('Failed to save changes', {
    description: 'Please check your network connection.',
  })
}

function showWarning() {
  toast.warning('Storage almost full', {
    description: 'You have used 90% of your storage quota.',
  })
}

function showInfo() {
  toast.info('New version available', {
    action: {
      label: 'Update',
      onClick: () => console.log('Updating...'),
    },
  })
}

function showWithAction() {
  toast('File deleted', {
    action: {
      label: 'Undo',
      onClick: () => console.log('Undo delete'),
    },
    cancel: {
      label: 'Dismiss',
      onClick: () => console.log('Dismissed'),
    },
  })
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button @click="showDefault">Default</Button>
    <Button @click="showSuccess" variant="outline">Success</Button>
    <Button @click="showError" variant="destructive">Error</Button>
    <Button @click="showWarning" variant="outline">Warning</Button>
    <Button @click="showInfo" variant="outline">Info</Button>
    <Button @click="showWithAction" variant="outline">With Action</Button>
  </div>
</template>
```

### Example 3 — Promise toast for async operations

```vue
<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'

function saveData() {
  const promise = new Promise<{ name: string }>((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() > 0.3) {
        resolve({ name: 'Document' })
      } else {
        reject(new Error('Network error'))
      }
    }, 2000)
  })

  toast.promise(promise, {
    loading: 'Saving document...',
    success: (data) => `${data.name} saved successfully!`,
    error: (err) => `Error: ${err.message}`,
  })
}
</script>

<template>
  <Button @click="saveData">Save Document</Button>
</template>
```

### Important Notes

- Place `<Toaster />` once in `App.vue` or your root layout. Do not render multiple Toaster instances.
- Enable `rich-colors` on `<Toaster>` for colored success/error/warning/info toasts.
- **pointer-events fix:** When using Sonner inside a `Dialog`, toasts may not be clickable. Add `pointer-events-auto` to the Toaster:
  ```vue
  <Toaster class="pointer-events-auto" />
  ```
- `toast.promise()` automatically shows loading/success/error states — ideal for API calls.
- To update an existing toast, pass the same `id`:
  ```typescript
  toast.loading('Uploading...', { id: 'upload' })
  // later:
  toast.success('Upload complete!', { id: 'upload' })
  ```
- Import `toast` from `vue-sonner` (not from `@/components/ui/sonner`). Import `Toaster` from `@/components/ui/sonner`.

**Incorrect — importing toast from wrong source:**
```typescript
import { toast } from '@/components/ui/sonner' // Wrong
```

**Correct:**
```typescript
import { toast } from 'vue-sonner'
import { Toaster } from '@/components/ui/sonner'
```

---
