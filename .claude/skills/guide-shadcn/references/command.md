---
title: "Command"
description: "Command palette — 9 sub-components (Command, CommandDialog, CommandInput, CommandItem, CommandGroup, CommandList, CommandEmpty, CommandSeparator, CommandShortcut). useMagicKeys for Cmd+K. Custom filter function."
tags: [command, command-palette, CommandDialog, useMagicKeys, search]
---

## Command / CommandDialog

A searchable command palette built on `cmdk-vue`. Used standalone or inside a Dialog for `Cmd+K` style interfaces.

### Sub-components

| Component | Purpose |
|---|---|
| `Command` | Root container — manages search state and keyboard navigation |
| `CommandDialog` | Command wrapped in a Dialog overlay |
| `CommandInput` | Search/filter input field |
| `CommandList` | Scrollable list container for results |
| `CommandEmpty` | Shown when no items match the filter |
| `CommandGroup` | Groups items under a heading |
| `CommandItem` | Individual selectable item |
| `CommandSeparator` | Visual divider between groups |
| `CommandShortcut` | Right-aligned shortcut hint text inside an item |

### Props

**Command**

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `string` | `undefined` | Currently selected value (v-model) |
| `filterFunction` | `(items: string[], query: string) => string[]` | built-in | Custom filter function |
| `label` | `string` | `undefined` | Accessible label for the command |

**CommandDialog**

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | Controls dialog open state (v-model:open) |
| `dialogClass` | `string` | `undefined` | Additional class for the dialog wrapper |

**CommandInput**

| Prop | Type | Default | Description |
|---|---|---|---|
| `placeholder` | `string` | `undefined` | Placeholder text |
| `disabled` | `boolean` | `false` | Disables the input |

**CommandItem**

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | **required** | Unique value for filtering and selection |
| `disabled` | `boolean` | `false` | Disables the item |
| `asChild` | `boolean` | `false` | Render as child element |

**CommandGroup**

| Prop | Type | Default | Description |
|---|---|---|---|
| `heading` | `string` | `undefined` | Group heading text |

### Composition Pattern

```
Command
  CommandInput
  CommandList
    CommandEmpty
    CommandGroup [heading]
      CommandItem [value]
        CommandShortcut (optional)
    CommandSeparator
    CommandGroup [heading]
      CommandItem [value]
```

### Example 1 — Basic inline command menu

```vue
<script setup lang="ts">
import {
  Command, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from '@/components/ui/command'
</script>

<template>
  <Command class="rounded-lg border shadow-md">
    <CommandInput placeholder="Type a command or search..." />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem value="calendar">
          <CalendarIcon class="mr-2 h-4 w-4" />
          Calendar
        </CommandItem>
        <CommandItem value="search-emoji">
          <SmileIcon class="mr-2 h-4 w-4" />
          Search Emoji
        </CommandItem>
        <CommandItem value="calculator">
          <CalculatorIcon class="mr-2 h-4 w-4" />
          Calculator
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Settings">
        <CommandItem value="profile">
          <UserIcon class="mr-2 h-4 w-4" />
          Profile
          <CommandShortcut>⌘P</CommandShortcut>
        </CommandItem>
        <CommandItem value="settings">
          <SettingsIcon class="mr-2 h-4 w-4" />
          Settings
          <CommandShortcut>⌘S</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</template>
```

### Example 2 — CommandDialog with `useMagicKeys` keyboard shortcut

Requires `@vueuse/core`. This is the standard `Cmd+K` command palette pattern.

```vue
<script setup lang="ts">
import { useMagicKeys } from '@vueuse/core'
import { ref, watch } from 'vue'
import {
  CommandDialog, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from '@/components/ui/command'

const open = ref(false)
const keys = useMagicKeys()
const CmdK = keys['Cmd+K']

watch(CmdK, (v) => {
  if (v) {
    open.value = !open.value
  }
})
</script>

<template>
  <div>
    <p class="text-sm text-muted-foreground">
      Press
      <kbd class="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
        <span class="text-xs">⌘</span>K
      </kbd>
    </p>

    <CommandDialog v-model:open="open">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem value="calendar">Calendar</CommandItem>
          <CommandItem value="search">Search</CommandItem>
          <CommandItem value="calculator">Calculator</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem value="profile">
            Profile
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem value="billing">
            Billing
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem value="settings">
            Settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  </div>
</template>
```

### Example 3 — Command with custom filter function

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Command, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandList,
} from '@/components/ui/command'

const selectedValue = ref('')

function customFilter(list: string[], search: string) {
  return list.filter(item => item.toLowerCase().startsWith(search.toLowerCase()))
}
</script>

<template>
  <Command v-model="selectedValue" :filter-function="customFilter" class="rounded-lg border">
    <CommandInput placeholder="Filter by prefix..." />
    <CommandList>
      <CommandEmpty>No matches.</CommandEmpty>
      <CommandGroup heading="Fruits">
        <CommandItem value="apple">Apple</CommandItem>
        <CommandItem value="apricot">Apricot</CommandItem>
        <CommandItem value="banana">Banana</CommandItem>
        <CommandItem value="blueberry">Blueberry</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</template>
```

### Important Notes

- `CommandItem` **must** have a `value` prop — it is used for filtering and keyboard selection.
- `useMagicKeys` from `@vueuse/core` is the recommended way to set up keyboard shortcuts. Always `watch` the key combo and toggle `open`.
- `CommandDialog` accepts `v-model:open` for two-way binding of the dialog state.
- Items are automatically filtered by the built-in fuzzy search. Override with `filterFunction` on `Command` for custom behavior.

---
