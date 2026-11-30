---
title: "Collapsible"
description: "Expandable/collapsible container — open/defaultOpen props. data-state attribute for CSS animations. Sub-components: Collapsible, CollapsibleTrigger, CollapsibleContent."
tags: [collapsible, expandable, data-state, CollapsibleTrigger, CollapsibleContent]
---

## Collapsible

A component that expands/collapses a panel of content. Commonly used for sidebars and expandable sections.

**Sub-components:** `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`

### Collapsible (Root) Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled open state |
| `default-open` | `boolean` | `false` | Whether the collapsible is open by default |
| `disabled` | `boolean` | `false` | Disables the trigger |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### CollapsibleTrigger Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'button'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### CollapsibleContent Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `force-mount` | `boolean` | `false` | Force mount the content regardless of open state |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:open` | `boolean` | Emitted when the open state changes |

### Data Attributes

| Attribute | Values | Description |
|---|---|---|
| `[data-state]` | `'open' \| 'closed'` | Present on root, trigger, and content |
| `[data-disabled]` | — | Present when disabled |

**Example 1 — Basic collapsible:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { ChevronsUpDown } from 'lucide-vue-next'

const isOpen = ref(false)
</script>

<template>
  <Collapsible v-model:open="isOpen" class="w-[350px] space-y-2">
    <div class="flex items-center justify-between space-x-4 px-4">
      <h4 class="text-sm font-semibold">@peduarte starred 3 repositories</h4>
      <CollapsibleTrigger as-child>
        <Button variant="ghost" size="sm" class="w-9 p-0">
          <ChevronsUpDown class="h-4 w-4" />
          <span class="sr-only">Toggle</span>
        </Button>
      </CollapsibleTrigger>
    </div>
    <div class="rounded-md border px-4 py-3 font-mono text-sm">@radix-ui/primitives</div>
    <CollapsibleContent class="space-y-2">
      <div class="rounded-md border px-4 py-3 font-mono text-sm">@radix-ui/colors</div>
      <div class="rounded-md border px-4 py-3 font-mono text-sm">@stitches/react</div>
    </CollapsibleContent>
  </Collapsible>
</template>
```

**Example 2 — Default open collapsible:**
```vue
<script setup lang="ts">
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
</script>

<template>
  <Collapsible default-open class="group/collapsible">
    <CollapsibleTrigger class="flex items-center gap-2 font-medium">
      Details
      <ChevronDown class="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
    </CollapsibleTrigger>
    <CollapsibleContent>
      <p class="mt-2 text-sm text-muted-foreground">
        Additional details are shown here when expanded.
      </p>
    </CollapsibleContent>
  </Collapsible>
</template>
```

**Example 3 — Disabled collapsible:**
```vue
<template>
  <Collapsible disabled>
    <CollapsibleTrigger class="text-sm font-medium text-muted-foreground cursor-not-allowed">
      Cannot toggle (disabled)
    </CollapsibleTrigger>
    <CollapsibleContent>
      <p>This content will not be shown.</p>
    </CollapsibleContent>
  </Collapsible>
</template>
```

> **Note:** Use the `data-state` attribute (`open`/`closed`) for CSS animations. The `group/collapsible` pattern with Tailwind's `group-data-[state=open]` is effective for rotating chevrons and sliding content.

---
