---
title: "Combobox"
description: "Searchable select — composition pattern from Popover + Command. Not a standalone component. Grouped options, accessibility attributes, Check icon pattern."
tags: [combobox, searchable-select, autocomplete, Popover, Command]
---

## Combobox (Searchable Select)

**Not a standalone component.** Combobox is a composition pattern built from `Popover` + `Command`. This is the standard shadcn-vue approach for searchable dropdowns.

### Required Components

| From | Components |
|---|---|
| `@/components/ui/popover` | `Popover`, `PopoverTrigger`, `PopoverContent` |
| `@/components/ui/command` | `Command`, `CommandInput`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandList` |
| `@/components/ui/button` | `Button` |
| `lucide-vue-next` | `Check`, `ChevronsUpDown` |
| `@/lib/utils` | `cn` |

### Composition Pattern

```
Popover [v-model:open]
  PopoverTrigger [as-child]
    Button [variant="outline", role="combobox"]
  PopoverContent [class="p-0"]
    Command [v-model]
      CommandInput
      CommandEmpty
      CommandList
        CommandGroup
          CommandItem [v-for, @select] --> close popover on select
            Check icon (conditional opacity)
```

### Example 1 — Basic combobox

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check, ChevronsUpDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandList,
} from '@/components/ui/command'
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover'

const frameworks = [
  { value: 'nuxt', label: 'Nuxt' },
  { value: 'remix', label: 'Remix' },
  { value: 'astro', label: 'Astro' },
  { value: 'next', label: 'Next.js' },
  { value: 'sveltekit', label: 'SvelteKit' },
]

const open = ref(false)
const value = ref('')

const selectedLabel = computed(
  () => frameworks.find(f => f.value === value.value)?.label
)
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        role="combobox"
        :aria-expanded="open"
        class="w-[200px] justify-between"
      >
        {{ selectedLabel ?? 'Select framework...' }}
        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[200px] p-0">
      <Command v-model="value">
        <CommandInput placeholder="Search framework..." />
        <CommandEmpty>No framework found.</CommandEmpty>
        <CommandList>
          <CommandGroup>
            <CommandItem
              v-for="framework in frameworks"
              :key="framework.value"
              :value="framework.value"
              @select="open = false"
            >
              <Check
                :class="cn('mr-2 h-4 w-4', value === framework.value ? 'opacity-100' : 'opacity-0')"
              />
              {{ framework.label }}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</template>
```

### Example 2 — Combobox with grouped options

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check, ChevronsUpDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandList, CommandSeparator,
} from '@/components/ui/command'
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover'

const frontendFrameworks = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'svelte', label: 'Svelte' },
]

const backendFrameworks = [
  { value: 'express', label: 'Express' },
  { value: 'fastify', label: 'Fastify' },
  { value: 'hono', label: 'Hono' },
]

const allFrameworks = [...frontendFrameworks, ...backendFrameworks]

const open = ref(false)
const value = ref('')

const selectedLabel = computed(
  () => allFrameworks.find(f => f.value === value.value)?.label
)
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button variant="outline" role="combobox" :aria-expanded="open" class="w-[220px] justify-between">
        {{ selectedLabel ?? 'Select framework...' }}
        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[220px] p-0">
      <Command v-model="value">
        <CommandInput placeholder="Search..." />
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandList>
          <CommandGroup heading="Frontend">
            <CommandItem
              v-for="fw in frontendFrameworks"
              :key="fw.value"
              :value="fw.value"
              @select="open = false"
            >
              <Check :class="cn('mr-2 h-4 w-4', value === fw.value ? 'opacity-100' : 'opacity-0')" />
              {{ fw.label }}
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Backend">
            <CommandItem
              v-for="fw in backendFrameworks"
              :key="fw.value"
              :value="fw.value"
              @select="open = false"
            >
              <Check :class="cn('mr-2 h-4 w-4', value === fw.value ? 'opacity-100' : 'opacity-0')" />
              {{ fw.label }}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</template>
```

### Important Notes

- Always set `PopoverContent` to `class="p-0"` so Command fills the entire dropdown.
- Close the popover on select with `@select="open = false"` on `CommandItem`.
- The `Check` icon uses conditional `opacity-0` / `opacity-100` to show which item is selected — do not conditionally render with `v-if` (breaks layout alignment).
- `role="combobox"` and `:aria-expanded="open"` on the trigger Button are required for accessibility.

---
