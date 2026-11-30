---
title: "AlertDialog"
description: "Confirmation dialog — 9 sub-components. Non-dismissable (no click-outside close). Cancel + Action buttons. Async action with loading state pattern."
tags: [alert-dialog, confirmation, destructive, AlertDialogAction, AlertDialogCancel]
---

## AlertDialog

A modal dialog for confirmations that requires an explicit user action. Unlike Dialog, the user cannot dismiss by clicking outside or pressing Escape.

### Sub-components

| Component | Purpose |
|---|---|
| `AlertDialog` | Root — manages open/close state |
| `AlertDialogTrigger` | Element that opens the alert dialog |
| `AlertDialogContent` | The modal panel |
| `AlertDialogHeader` | Layout wrapper for title + description |
| `AlertDialogTitle` | Accessible title (required) |
| `AlertDialogDescription` | Accessible description |
| `AlertDialogFooter` | Layout wrapper for action buttons |
| `AlertDialogCancel` | Closes the dialog (secondary action) |
| `AlertDialogAction` | Confirms the action (primary action) |

### Props

**AlertDialog (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |

**AlertDialogContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes |

**AlertDialogTrigger / AlertDialogCancel / AlertDialogAction**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes |

### Example: Basic Confirmation

```vue
<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
</script>

<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button variant="destructive">Delete Account</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone. This will permanently delete your account
          and remove your data from our servers.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction>Continue</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
```

### Example: Programmatic with Async Action

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

const open = ref(false)
const isDeleting = ref(false)

function confirmDelete() {
  open.value = true
}

async function handleDelete() {
  isDeleting.value = true
  try {
    await deleteItem()
    open.value = false
  } finally {
    isDeleting.value = false
  }
}

async function deleteItem() {
  // API call
}
</script>

<template>
  <Button variant="destructive" @click="confirmDelete">Delete</Button>

  <AlertDialog v-model:open="open">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete item?</AlertDialogTitle>
        <AlertDialogDescription>
          This cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="isDeleting">Cancel</AlertDialogCancel>
        <AlertDialogAction :disabled="isDeleting" @click.prevent="handleDelete">
          {{ isDeleting ? 'Deleting...' : 'Delete' }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
```

### Important Notes

- AlertDialog cannot be dismissed by clicking outside or pressing Escape — this is by design for destructive confirmations.
- Use `@click.prevent` on `AlertDialogAction` if you need to run async logic before closing.
- Use regular `Dialog` if the user should be able to dismiss freely.

---
