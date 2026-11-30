---
title: "Kbd"
description: "Keyboard shortcut display component. Renders keyboard keys with platform-aware modifier symbols."
tags: [kbd, keyboard, shortcut, keybinding]
---

# Kbd

Displays keyboard keys and shortcuts in a visually distinct inline element. Useful for showing keyboard shortcuts in tooltips, menus, and documentation.

**Install:**

```bash
npx shadcn-vue@latest add kbd
```

## Kbd Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `keys` | `string[]` | — | Array of key names to display |
| `class` | `string` | — | Additional CSS classes |

**Import:**

```ts
import { Kbd } from '@/components/ui/kbd'
```

## Example 1 — Basic Usage

```vue
<script setup lang="ts">
import { Kbd } from '@/components/ui/kbd'
</script>

<template>
  <div class="flex items-center gap-1">
    <span class="text-sm text-muted-foreground">Save:</span>
    <Kbd :keys="['⌘', 'S']" />
  </div>
</template>
```

## Example 2 — In Dropdown Menu Shortcut

```vue
<script setup lang="ts">
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuShortcut, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { Button } from '@/components/ui/button'
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline">File</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>
        Save
        <DropdownMenuShortcut>
          <Kbd :keys="['⌘', 'S']" />
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        Copy
        <DropdownMenuShortcut>
          <Kbd :keys="['⌘', 'C']" />
        </DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

## Example 3 — Standalone Keys

```vue
<template>
  <div class="flex items-center gap-2 text-sm text-muted-foreground">
    Press <Kbd :keys="['Esc']" /> to close or <Kbd :keys="['Enter']" /> to confirm
  </div>
</template>
```

## Common Key Symbols

| Key | Symbol | Platform |
|---|---|---|
| Command | `⌘` | macOS |
| Control | `Ctrl` | Windows/Linux |
| Option/Alt | `⌥` (mac) / `Alt` | Both |
| Shift | `⇧` | Both |
| Enter/Return | `↵` or `Enter` | Both |
| Escape | `Esc` | Both |
| Backspace | `⌫` | Both |
| Delete | `Del` | Both |
| Arrow keys | `↑` `↓` `←` `→` | Both |

---
