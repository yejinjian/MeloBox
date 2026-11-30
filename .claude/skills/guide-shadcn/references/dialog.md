---
title: "Dialog"
description: "Modal window overlay — 9 sub-components (Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogScrollContent). Props tables, v-model:open, programmatic control, form inside dialog."
tags: [dialog, modal, overlay, DialogTrigger, DialogContent]
---

## Dialog

A modal window that overlays the page content with a backdrop.

### Sub-components

| Component | Purpose |
|---|---|
| `Dialog` | Root — manages open/close state |
| `DialogTrigger` | Element that opens the dialog |
| `DialogContent` | The modal panel (includes built-in overlay/backdrop and close button) |
| `DialogHeader` | Layout wrapper for title + description |
| `DialogTitle` | Accessible title (required for screen readers) |
| `DialogDescription` | Accessible description text |
| `DialogFooter` | Layout wrapper for action buttons |
| `DialogClose` | Closes the dialog when clicked |
| `DialogScrollContent` | Variant of Content that handles long scrollable content |

### Props

**Dialog (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |
| `modal` | `boolean` | `true` | When `true`, traps focus and prevents outside interaction |

**DialogContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `forceMount` | `boolean` | `false` | Force mount in DOM even when closed |
| `trapFocus` | `boolean` | `true` | Trap focus within dialog |
| `class` | `string` | — | Additional CSS classes |

**DialogTrigger**

| Prop | Type | Default | Description |
|---|---|---|---|
| `as-child` | `boolean` | `false` | Merge onto child element instead of wrapping |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when open state changes (use with `v-model:open`) |

### Example: Basic Dialog

```vue
<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button variant="outline">Edit Profile</Button>
    </DialogTrigger>
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>
          Make changes to your profile here. Click save when you're done.
        </DialogDescription>
      </DialogHeader>
      <div class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
          <label for="name" class="text-right">Name</label>
          <input id="name" class="col-span-3" />
        </div>
      </div>
      <DialogFooter>
        <Button type="submit">Save changes</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

### Example: Programmatic Control with v-model:open

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

const open = ref(false)

function openDialog() {
  open.value = true
}

function onSave() {
  // perform save logic
  open.value = false
}
</script>

<template>
  <Button @click="openDialog">Open Programmatically</Button>

  <Dialog v-model:open="open">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Programmatic Dialog</DialogTitle>
        <DialogDescription>
          This dialog was opened via code, not a trigger element.
        </DialogDescription>
      </DialogHeader>
      <div class="py-4">
        <p>Dialog content here.</p>
      </div>
      <Button @click="onSave">Save & Close</Button>
    </DialogContent>
  </Dialog>
</template>
```

### Example: Dialog with Form

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const name = ref('')
const email = ref('')

function handleSubmit() {
  console.log('Submitted:', { name: name.value, email: email.value })
}
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button>Create Account</Button>
    </DialogTrigger>
    <DialogContent class="sm:max-w-[425px]">
      <form @submit.prevent="handleSubmit">
        <DialogHeader>
          <DialogTitle>Create account</DialogTitle>
          <DialogDescription>
            Fill in your details below to create a new account.
          </DialogDescription>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <Label for="form-name" class="text-right">Name</Label>
            <Input id="form-name" v-model="name" class="col-span-3" />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label for="form-email" class="text-right">Email</Label>
            <Input id="form-email" v-model="email" type="email" class="col-span-3" />
          </div>
        </div>
        <DialogFooter>
          <DialogClose as-child>
            <Button type="button" variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit">Create</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
```

### Important Notes

- `DialogTitle` is required for accessibility. Screen readers announce it when the dialog opens.
- `DialogContent` automatically renders a backdrop overlay and a close (X) button.
- Use `DialogScrollContent` instead of `DialogContent` when the body may exceed viewport height.
- Setting `modal={false}` disables focus trapping and backdrop — rarely needed.

---
