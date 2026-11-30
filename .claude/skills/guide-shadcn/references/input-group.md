---
title: "Input Group"
description: "Groups an input with addons (icons, text, buttons) on the left or right side. Provides visual attachment of elements to an input field."
tags: [input-group, input, addon, prefix, suffix]
---

# Input Group

Groups an input with addons such as icons, text prefixes/suffixes, or buttons. The addons visually attach to the input field.

**Install:**

```bash
npx shadcn-vue@latest add input-group
```

## Sub-components

| Component | Description |
|---|---|
| `InputGroup` | Container that groups input with addons |
| `InputGroupAddon` | Addon element (prefix or suffix) |

## InputGroup Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Additional CSS classes |

## InputGroupAddon Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Additional CSS classes |

**Import:**

```ts
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group'
import { Input } from '@/components/ui/input'
```

## Example 1 — Input with Icon Prefix

```vue
<script setup lang="ts">
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-vue-next'
</script>

<template>
  <InputGroup>
    <InputGroupAddon>
      <Search class="h-4 w-4 text-muted-foreground" />
    </InputGroupAddon>
    <Input placeholder="Search..." />
  </InputGroup>
</template>
```

## Example 2 — Input with Text Addon

```vue
<template>
  <InputGroup>
    <InputGroupAddon>https://</InputGroupAddon>
    <Input placeholder="example.com" />
  </InputGroup>
</template>
```

## Example 3 — Input with Suffix

```vue
<template>
  <InputGroup>
    <Input placeholder="0.00" type="number" />
    <InputGroupAddon>USD</InputGroupAddon>
  </InputGroup>
</template>
```

## Example 4 — Input with Both Prefix and Suffix

```vue
<script setup lang="ts">
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group'
import { Input } from '@/components/ui/input'
import { DollarSign, Info } from 'lucide-vue-next'
</script>

<template>
  <InputGroup>
    <InputGroupAddon>
      <DollarSign class="h-4 w-4 text-muted-foreground" />
    </InputGroupAddon>
    <Input placeholder="Amount" type="number" />
    <InputGroupAddon>.00</InputGroupAddon>
  </InputGroup>
</template>
```

---
