---
title: "Pagination"
description: "Page navigation — scoped slots with items array (type page/ellipsis). Props: itemsPerPage, total, siblingCount, showEdges. First/Last/Prev/Next controls."
tags: [pagination, PaginationList, PaginationListItem, PaginationEllipsis]
---

## Pagination

Provides page navigation with scoped slots. The root `Pagination` exposes `{ page }` (current page number), and `PaginationList` (or `PaginationContent`) exposes `{ items }` — an array of `{ type: 'page' | 'ellipsis', value: number }`.

**Sub-components:** `Pagination`, `PaginationContent` (or `PaginationList`), `PaginationItem` (or `PaginationListItem`), `PaginationEllipsis`, `PaginationFirst`, `PaginationLast`, `PaginationNext`, `PaginationPrevious` (or `PaginationPrev`)

### Pagination (Root) Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `total` | `number` | `0` | Total number of items |
| `items-per-page` | `number` | `10` | Number of items per page |
| `sibling-count` | `number` | `2` | Number of sibling pages around current page |
| `default-page` | `number` | `1` | Default active page |
| `page` | `number` | — | Controlled current page (use with `@update:page`) |
| `show-edges` | `boolean` | `false` | Show first and last page buttons |
| `disabled` | `boolean` | `false` | Disables all pagination controls |
| `as` | `AsTag \| Component` | `'nav'` | Element or component to render as |

### PaginationItem / PaginationListItem Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | — (required) | Page number this item represents |
| `as` | `AsTag \| Component` | `'button'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### PaginationEllipsis Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `index` | `number` | — | Index for keying the ellipsis |

**Example 1 — Basic pagination with Button styling:**
```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  Pagination, PaginationEllipsis, PaginationFirst,
  PaginationLast, PaginationList, PaginationListItem,
  PaginationNext, PaginationPrev,
} from '@/components/ui/pagination'
</script>

<template>
  <Pagination v-slot="{ page }" :items-per-page="10" :total="100" :sibling-count="1" show-edges>
    <PaginationList v-slot="{ items }" class="flex items-center gap-1">
      <PaginationFirst />
      <PaginationPrev />
      <template v-for="(item, index) in items">
        <PaginationListItem v-if="item.type === 'page'" :key="index" :value="item.value" as-child>
          <Button class="w-10 h-10 p-0" :variant="item.value === page ? 'default' : 'outline'">
            {{ item.value }}
          </Button>
        </PaginationListItem>
        <PaginationEllipsis v-else :key="item.type" :index="index" />
      </template>
      <PaginationNext />
      <PaginationLast />
    </PaginationList>
  </Pagination>
</template>
```

**Example 2 — Simplified pagination without edges:**
```vue
<script setup lang="ts">
import {
  Pagination, PaginationContent, PaginationEllipsis,
  PaginationItem, PaginationNext, PaginationPrevious,
} from '@/components/ui/pagination'
</script>

<template>
  <Pagination v-slot="{ page }" :items-per-page="10" :total="30" :default-page="2">
    <PaginationContent v-slot="{ items }">
      <PaginationPrevious />
      <template v-for="(item, index) in items" :key="index">
        <PaginationItem
          v-if="item.type === 'page'"
          :value="item.value"
          :is-active="item.value === page"
        >
          {{ item.value }}
        </PaginationItem>
      </template>
      <PaginationEllipsis :index="4" />
      <PaginationNext />
    </PaginationContent>
  </Pagination>
</template>
```

**Example 3 — Controlled pagination:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Pagination, PaginationContent, PaginationItem,
  PaginationNext, PaginationPrevious,
} from '@/components/ui/pagination'

const currentPage = ref(1)
</script>

<template>
  <Pagination
    v-slot="{ page }"
    v-model:page="currentPage"
    :items-per-page="5"
    :total="50"
  >
    <PaginationContent v-slot="{ items }">
      <PaginationPrevious />
      <template v-for="(item, index) in items" :key="index">
        <PaginationItem
          v-if="item.type === 'page'"
          :value="item.value"
          :is-active="item.value === page"
        >
          {{ item.value }}
        </PaginationItem>
      </template>
      <PaginationNext />
    </PaginationContent>
  </Pagination>
  <p class="mt-2 text-sm text-muted-foreground">Current page: {{ currentPage }}</p>
</template>
```

> **Note:** The sub-component names vary between import paths. Some registries export `PaginationList`/`PaginationListItem`/`PaginationPrev`, others export `PaginationContent`/`PaginationItem`/`PaginationPrevious`. Check your local `@/components/ui/pagination` barrel export.

---
