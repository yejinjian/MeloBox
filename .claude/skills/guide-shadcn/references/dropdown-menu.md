---
title: "DropdownMenu"
description: "Action menu — 14 sub-components. Supports groups, labels, separators, checkboxes, radio groups, sub-menus, keyboard shortcuts. Props and events tables."
tags: [dropdown-menu, menu, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem, sub-menu]
---

## DropdownMenu

A menu of actions triggered by a button. Supports item groups, checkboxes, radio groups, sub-menus, and keyboard shortcuts.

### Sub-components

| Component | Purpose |
|---|---|
| `DropdownMenu` | Root — manages open/close state |
| `DropdownMenuTrigger` | Element that opens the menu |
| `DropdownMenuContent` | The floating menu panel |
| `DropdownMenuItem` | A clickable menu item |
| `DropdownMenuCheckboxItem` | A togglable checkbox menu item |
| `DropdownMenuRadioGroup` | Groups radio items |
| `DropdownMenuRadioItem` | A radio-selectable menu item |
| `DropdownMenuLabel` | Non-interactive label/heading |
| `DropdownMenuSeparator` | Visual divider |
| `DropdownMenuShortcut` | Keyboard shortcut text (display only) |
| `DropdownMenuGroup` | Groups related items |
| `DropdownMenuSub` | Sub-menu root |
| `DropdownMenuSubTrigger` | Element that opens a sub-menu |
| `DropdownMenuSubContent` | Sub-menu floating panel |
| `DropdownMenuPortal` | Portals content to document body |

### Props

**DropdownMenu (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Initial open state (uncontrolled) |
| `dir` | `'ltr' \| 'rtl'` | — | Reading direction |
| `modal` | `boolean` | `true` | Trap focus within menu |

**DropdownMenuContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Preferred side |
| `sideOffset` | `number` | `4` | Distance from trigger in pixels |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment relative to trigger |
| `alignOffset` | `number` | `0` | Alignment offset in pixels |
| `avoidCollisions` | `boolean` | `true` | Flip/shift to stay in viewport |
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes |

**DropdownMenuItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Disable the item |
| `textValue` | `string` | — | Text for typeahead (if content is non-text) |
| `class` | `string` | — | Additional CSS classes |

**DropdownMenuCheckboxItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `boolean` | `false` | Controlled checked state |
| `disabled` | `boolean` | `false` | Disable the item |

**DropdownMenuRadioItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Value for the radio group |
| `disabled` | `boolean` | `false` | Disable the item |

### Events

| Event | Component | Payload | Description |
|---|---|---|---|
| `update:open` | Root | `boolean` | Open state changed |
| `select` | MenuItem | `Event` | Item selected (call `event.preventDefault()` to keep menu open) |
| `update:checked` | CheckboxItem | `boolean` | Checkbox toggled |
| `update:modelValue` | RadioGroup | `string` | Radio selection changed |

### Example: Basic Action Menu

```vue
<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

function handleEdit() { /* ... */ }
function handleDuplicate() { /* ... */ }
function handleDelete() { /* ... */ }
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon">
        <span class="sr-only">Open menu</span>
        ...
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuLabel>Actions</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem @click="handleEdit">Edit</DropdownMenuItem>
      <DropdownMenuItem @click="handleDuplicate">Duplicate</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem class="text-destructive" @click="handleDelete">
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

### Example: Checkboxes and Radio Groups

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const showStatusBar = ref(true)
const showActivityBar = ref(false)
const theme = ref('system')
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline">Preferences</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="w-56">
      <DropdownMenuLabel>Appearance</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem v-model:checked="showStatusBar">
        Status Bar
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem v-model:checked="showActivityBar">
        Activity Bar
      </DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Theme</DropdownMenuLabel>
      <DropdownMenuRadioGroup v-model="theme">
        <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

### Example: Sub-menu

```vue
<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline">Options</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="w-48">
      <DropdownMenuItem>New File</DropdownMenuItem>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Email</DropdownMenuItem>
          <DropdownMenuItem>Slack</DropdownMenuItem>
          <DropdownMenuItem>Copy Link</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem>Settings</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

### Important Notes

- Set `modal={false}` on the root if the dropdown is nested inside another overlay (e.g., a Dialog) to avoid scroll-lock conflicts.
- Use `@select` with `event.preventDefault()` on an item to perform an action without closing the menu.
- `DropdownMenuShortcut` is display-only. You must implement keyboard shortcuts separately (e.g., with `@vueuse/core` `useMagicKeys`).

---
