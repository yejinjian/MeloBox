---
title: "Empty"
description: "Empty state component for displaying placeholder content when no data is available. Supports icon, title, description, and action slots."
tags: [empty, empty-state, placeholder, no-data, no-results]
---

# Empty

A component for displaying empty states — when a list, table, or section has no content to show. Provides a structured layout with icon, title, description, and optional action.

**Install:**

```bash
npx shadcn-vue@latest add empty
```

## Sub-components

| Component | Description |
|---|---|
| `Empty` | Root container |
| `EmptyIcon` | Icon/illustration area |
| `EmptyTitle` | Title text |
| `EmptyDescription` | Description text |
| `EmptyActions` | Container for action buttons |

**Import:**

```ts
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/ui/empty'
```

## Example 1 — Basic Empty State

```vue
<script setup lang="ts">
import {
  Empty, EmptyDescription, EmptyIcon, EmptyTitle, EmptyActions,
} from '@/components/ui/empty'
import { Button } from '@/components/ui/button'
import { InboxIcon } from 'lucide-vue-next'
</script>

<template>
  <Empty>
    <EmptyIcon>
      <InboxIcon class="h-10 w-10 text-muted-foreground" />
    </EmptyIcon>
    <EmptyTitle>No messages</EmptyTitle>
    <EmptyDescription>
      You don't have any messages yet. Start a conversation to see them here.
    </EmptyDescription>
    <EmptyActions>
      <Button>Compose Message</Button>
    </EmptyActions>
  </Empty>
</template>
```

## Example 2 — No Search Results

```vue
<script setup lang="ts">
import {
  Empty, EmptyDescription, EmptyIcon, EmptyTitle,
} from '@/components/ui/empty'
import { SearchXIcon } from 'lucide-vue-next'
</script>

<template>
  <Empty>
    <EmptyIcon>
      <SearchXIcon class="h-10 w-10 text-muted-foreground" />
    </EmptyIcon>
    <EmptyTitle>No results found</EmptyTitle>
    <EmptyDescription>
      Try adjusting your search or filter to find what you're looking for.
    </EmptyDescription>
  </Empty>
</template>
```

## Example 3 — In a Card

```vue
<script setup lang="ts">
import { Card, CardContent } from '@/components/ui/card'
import {
  Empty, EmptyDescription, EmptyIcon, EmptyTitle, EmptyActions,
} from '@/components/ui/empty'
import { Button } from '@/components/ui/button'
import { FolderOpen } from 'lucide-vue-next'
</script>

<template>
  <Card>
    <CardContent class="py-10">
      <Empty>
        <EmptyIcon>
          <FolderOpen class="h-10 w-10 text-muted-foreground" />
        </EmptyIcon>
        <EmptyTitle>No projects</EmptyTitle>
        <EmptyDescription>Get started by creating your first project.</EmptyDescription>
        <EmptyActions>
          <Button>Create Project</Button>
        </EmptyActions>
      </Empty>
    </CardContent>
  </Card>
</template>
```

---
