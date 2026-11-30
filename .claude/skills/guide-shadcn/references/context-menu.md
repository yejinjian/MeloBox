---
title: "ContextMenu"
description: "Right-click menu — 14 sub-components. Shared API pattern with DropdownMenu and Menubar. Supports sub-menus, checkboxes, radio groups."
tags: [context-menu, right-click, ContextMenuItem, ContextMenuCheckboxItem]
---

## ContextMenu

A menu that appears on right-click. Same sub-component structure as DropdownMenu.

### Sub-components

| Component | Purpose |
|---|---|
| `ContextMenu` | Root — manages open/close state |
| `ContextMenuTrigger` | Area where right-click activates the menu |
| `ContextMenuContent` | The floating menu panel |
| `ContextMenuItem` | A clickable menu item |
| `ContextMenuCheckboxItem` | A togglable checkbox item |
| `ContextMenuRadioGroup` | Groups radio items |
| `ContextMenuRadioItem` | A radio-selectable item |
| `ContextMenuLabel` | Non-interactive label/heading |
| `ContextMenuSeparator` | Visual divider |
| `ContextMenuShortcut` | Keyboard shortcut display |
| `ContextMenuGroup` | Groups related items |
| `ContextMenuSub` | Sub-menu root |
| `ContextMenuSubTrigger` | Element that opens a sub-menu |
| `ContextMenuSubContent` | Sub-menu floating panel |

### Props

**ContextMenu (Root)**

| Prop | Type | Default | Description |
|---|---|---|---|
| `dir` | `'ltr' \| 'rtl'` | — | Reading direction |
| `modal` | `boolean` | `true` | Trap focus within menu |

**ContextMenuContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `alignOffset` | `number` | `0` | Alignment offset in pixels |
| `avoidCollisions` | `boolean` | `true` | Flip/shift to stay in viewport |
| `forceMount` | `boolean` | `false` | Force mount in DOM |
| `class` | `string` | — | Additional CSS classes |

**ContextMenuItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Disable the item |
| `textValue` | `string` | — | Text for typeahead |
| `class` | `string` | — | Additional CSS classes |

### Events

| Event | Component | Payload | Description |
|---|---|---|---|
| `select` | MenuItem | `Event` | Item selected |
| `update:checked` | CheckboxItem | `boolean` | Checkbox toggled |
| `update:modelValue` | RadioGroup | `string` | Radio selection changed |

### Example: Basic Context Menu

```vue
<script setup lang="ts">
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
</script>

<template>
  <ContextMenu>
    <ContextMenuTrigger class="flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm">
      Right click here
    </ContextMenuTrigger>
    <ContextMenuContent class="w-64">
      <ContextMenuItem>
        Back
        <ContextMenuShortcut>Alt+Left</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem>
        Forward
        <ContextMenuShortcut>Alt+Right</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem>
        Reload
        <ContextMenuShortcut>Ctrl+R</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem>Save As...</ContextMenuItem>
      <ContextMenuItem>Print</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
</template>
```

### Example: Context Menu with Sub-menu and Checkboxes

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'

const showBookmarks = ref(true)
const showFullUrls = ref(false)
</script>

<template>
  <ContextMenu>
    <ContextMenuTrigger class="flex h-[200px] w-[350px] items-center justify-center rounded-md border border-dashed">
      Right click here
    </ContextMenuTrigger>
    <ContextMenuContent class="w-64">
      <ContextMenuItem>New Tab</ContextMenuItem>
      <ContextMenuItem>New Window</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuCheckboxItem v-model:checked="showBookmarks">
        Show Bookmarks
      </ContextMenuCheckboxItem>
      <ContextMenuCheckboxItem v-model:checked="showFullUrls">
        Show Full URLs
      </ContextMenuCheckboxItem>
      <ContextMenuSeparator />
      <ContextMenuLabel>Share</ContextMenuLabel>
      <ContextMenuSub>
        <ContextMenuSubTrigger>Share via...</ContextMenuSubTrigger>
        <ContextMenuSubContent class="w-48">
          <ContextMenuItem>Email</ContextMenuItem>
          <ContextMenuItem>Slack</ContextMenuItem>
          <ContextMenuItem>Copy Link</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
    </ContextMenuContent>
  </ContextMenu>
</template>
```

### Important Notes

- `ContextMenuTrigger` defines the right-clickable area. It renders as a `<span>` by default; use `as-child` or style it as a block.
- ContextMenu has the same sub-component API as DropdownMenu (checkboxes, radio groups, sub-menus).
- The menu appears at the cursor position, not anchored to the trigger element.

---
