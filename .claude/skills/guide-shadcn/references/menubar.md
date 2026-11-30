---
title: "Menubar"
description: "Application menubar — 14 sub-components. File/Edit/View pattern. Checkboxes, radio groups, sub-menus, keyboard shortcuts. Shared API with DropdownMenu/ContextMenu."
tags: [menubar, menu-bar, MenubarItem, MenubarCheckboxItem, MenubarRadioItem]
---

## Menubar

A desktop app-style horizontal menu bar (File, Edit, View pattern). Supports keyboard navigation, shortcuts, checkboxes, radio groups, and submenus.

### Sub-components

| Component | Purpose |
|---|---|
| `Menubar` | Root container for the menu bar |
| `MenubarMenu` | Individual menu (e.g., "File") |
| `MenubarTrigger` | Button label for a menu |
| `MenubarContent` | Dropdown content panel |
| `MenubarItem` | Standard menu item |
| `MenubarCheckboxItem` | Menu item with checkbox |
| `MenubarRadioGroup` | Radio group container |
| `MenubarRadioItem` | Radio option item |
| `MenubarSub` | Submenu wrapper |
| `MenubarSubTrigger` | Submenu trigger (shows arrow) |
| `MenubarSubContent` | Submenu content panel |
| `MenubarSeparator` | Visual divider |
| `MenubarShortcut` | Right-aligned shortcut hint text |
| `MenubarLabel` | Non-interactive label |
| `MenubarGroup` | Logical grouping of items |

### Props

**MenubarItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Disables the item |
| `textValue` | `string` | `undefined` | Text for typeahead search |
| `asChild` | `boolean` | `false` | Render as child element |

**MenubarCheckboxItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `boolean` | `false` | Checked state (v-model:checked) |
| `disabled` | `boolean` | `false` | Disables the item |

**MenubarRadioItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | **required** | Radio value |
| `disabled` | `boolean` | `false` | Disables the item |

**MenubarSubTrigger**

| Prop | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Disables the trigger |
| `textValue` | `string` | `undefined` | Text for typeahead search |

### Composition Pattern

```
Menubar
  MenubarMenu
    MenubarTrigger
    MenubarContent
      MenubarLabel (optional)
      MenubarItem
        MenubarShortcut (optional)
      MenubarSeparator
      MenubarCheckboxItem [v-model:checked]
      MenubarRadioGroup [v-model]
        MenubarRadioItem [value]
      MenubarSub
        MenubarSubTrigger
        MenubarSubContent
          MenubarItem
```

### Example 1 — Basic menubar

```vue
<script setup lang="ts">
import {
  Menubar, MenubarContent, MenubarItem, MenubarMenu,
  MenubarSeparator, MenubarShortcut, MenubarTrigger,
} from '@/components/ui/menubar'
</script>

<template>
  <Menubar>
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>
          New Tab <MenubarShortcut>⌘T</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>
          New Window <MenubarShortcut>⌘N</MenubarShortcut>
        </MenubarItem>
        <MenubarItem disabled>
          New Incognito Window
        </MenubarItem>
        <MenubarSeparator />
        <MenubarItem>
          Share
        </MenubarItem>
        <MenubarSeparator />
        <MenubarItem>
          Print <MenubarShortcut>⌘P</MenubarShortcut>
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>

    <MenubarMenu>
      <MenubarTrigger>Edit</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>
          Undo <MenubarShortcut>⌘Z</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>
          Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut>
        </MenubarItem>
        <MenubarSeparator />
        <MenubarItem>
          Cut <MenubarShortcut>⌘X</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>
          Copy <MenubarShortcut>⌘C</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>
          Paste <MenubarShortcut>⌘V</MenubarShortcut>
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>

    <MenubarMenu>
      <MenubarTrigger>View</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>
          Zoom In <MenubarShortcut>⌘+</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>
          Zoom Out <MenubarShortcut>⌘-</MenubarShortcut>
        </MenubarItem>
        <MenubarSeparator />
        <MenubarItem>
          Toggle Fullscreen
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>
  </Menubar>
</template>
```

### Example 2 — Menubar with checkboxes, radio groups, and submenus

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem,
  MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator,
  MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger,
  MenubarTrigger,
} from '@/components/ui/menubar'

const showBookmarks = ref(true)
const showFullUrls = ref(false)
const selectedPerson = ref('pedro')
</script>

<template>
  <Menubar>
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>
          New Tab <MenubarShortcut>⌘T</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>
          New Window <MenubarShortcut>⌘N</MenubarShortcut>
        </MenubarItem>
        <MenubarSeparator />
        <MenubarSub>
          <MenubarSubTrigger>Share</MenubarSubTrigger>
          <MenubarSubContent>
            <MenubarItem>Email Link</MenubarItem>
            <MenubarItem>Messages</MenubarItem>
            <MenubarItem>Notes</MenubarItem>
          </MenubarSubContent>
        </MenubarSub>
        <MenubarSeparator />
        <MenubarItem>
          Print <MenubarShortcut>⌘P</MenubarShortcut>
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>

    <MenubarMenu>
      <MenubarTrigger>View</MenubarTrigger>
      <MenubarContent>
        <MenubarCheckboxItem v-model:checked="showBookmarks">
          Show Bookmarks <MenubarShortcut>⌘⇧B</MenubarShortcut>
        </MenubarCheckboxItem>
        <MenubarCheckboxItem v-model:checked="showFullUrls">
          Show Full URLs
        </MenubarCheckboxItem>
        <MenubarSeparator />
        <MenubarRadioGroup v-model="selectedPerson">
          <MenubarRadioItem value="andy">Andy</MenubarRadioItem>
          <MenubarRadioItem value="pedro">Pedro</MenubarRadioItem>
          <MenubarRadioItem value="benoit">Benoit</MenubarRadioItem>
        </MenubarRadioGroup>
      </MenubarContent>
    </MenubarMenu>
  </Menubar>
</template>
```

### Important Notes

- `MenubarShortcut` is purely visual — it does not register actual keyboard shortcuts. Implement shortcut handlers separately (e.g., with `useMagicKeys`).
- Keyboard navigation works automatically: arrow keys move between items, Enter selects, Escape closes.
- Menus open on click by default and support hover switching between open menus.
- For accessible typeahead, set the `textValue` prop on items whose content is not plain text.

---
