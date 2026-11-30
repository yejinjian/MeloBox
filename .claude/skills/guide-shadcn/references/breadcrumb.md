---
title: "Breadcrumb"
description: "Navigation breadcrumbs — 6 sub-components. Vue Router as-child pattern. BreadcrumbEllipsis for collapsed items. BreadcrumbPage for current page."
tags: [breadcrumb, navigation, BreadcrumbLink, BreadcrumbPage, as-child]
---

## Breadcrumb

Displays the path to the current resource using a hierarchy of links. Use `as-child` on `BreadcrumbLink` for Vue Router integration. `BreadcrumbPage` marks the current page (rendered as `<span>`, not a link).

**Sub-components:** `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`

### Breadcrumb (Root) Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'nav'` | Element or component to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### BreadcrumbLink Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `href` | `string` | — | Link destination |
| `as` | `AsTag \| Component` | `'a'` | Element or component to render as |
| `as-child` | `boolean` | `false` | When `true`, delegates rendering to the child (e.g. `<RouterLink>`) |

### BreadcrumbSeparator Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'li'` | Element or component to render as |

> The default separator is `/`. Override it by placing a custom icon in the default slot of `BreadcrumbSeparator`.

**Example 1 — Basic breadcrumb:**
```vue
<script setup lang="ts">
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
</script>

<template>
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbLink href="/components">Components</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
</template>
```

**Example 2 — With Vue Router (`as-child` pattern):**
```vue
<script setup lang="ts">
import { RouterLink } from 'vue-router'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
</script>

<template>
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink as-child>
          <RouterLink to="/">Home</RouterLink>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbLink as-child>
          <RouterLink to="/dashboard">Dashboard</RouterLink>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Settings</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
</template>
```

**Example 3 — Collapsed breadcrumb with ellipsis:**
```vue
<script setup lang="ts">
import {
  Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
</script>

<template>
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbEllipsis />
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbLink href="/components">Components</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Current Page</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
</template>
```

> **Note:** Use `BreadcrumbEllipsis` to collapse long breadcrumb paths. Combine with a `DropdownMenu` to let users expand the hidden items.

---
