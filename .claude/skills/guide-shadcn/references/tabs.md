---
title: "Tabs"
description: "Tabbed content panels — TabsList + TabsTrigger + TabsContent matched by value. Controlled/uncontrolled, activation mode auto/manual, orientation."
tags: [tabs, TabsList, TabsTrigger, TabsContent]
---

## Tabs

Matched by `value` between `TabsTrigger` and `TabsContent`. Only one tab panel is visible at a time.

**Sub-components:** `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`

### Tabs (Root) Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `default-value` | `string` | — | The value of the tab to select by default |
| `model-value` | `string` | — | Controlled active tab value |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Orientation of the tabs |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | Reading direction |
| `activation-mode` | `'automatic' \| 'manual'` | `'automatic'` | Whether tabs activate on focus (`automatic`) or on click (`manual`) |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

### TabsList Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |
| `loop` | `boolean` | `true` | Whether keyboard navigation should loop |

### TabsTrigger Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — (required) | Unique value matching a `TabsContent` |
| `disabled` | `boolean` | `false` | Disables this trigger |
| `as` | `AsTag \| Component` | `'button'` | Element or component to render as |

### TabsContent Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — (required) | Unique value matching a `TabsTrigger` |
| `as` | `AsTag \| Component` | `'div'` | Element or component to render as |

**Example 1 — Basic tabs:**
```vue
<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
</script>

<template>
  <Tabs default-value="account" class="w-[400px]">
    <TabsList>
      <TabsTrigger value="account">Account</TabsTrigger>
      <TabsTrigger value="password">Password</TabsTrigger>
    </TabsList>
    <TabsContent value="account">
      Make changes to your account here.
    </TabsContent>
    <TabsContent value="password">
      Change your password here.
    </TabsContent>
  </Tabs>
</template>
```

**Example 2 — Controlled tabs with v-model:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const activeTab = ref('overview')
</script>

<template>
  <Tabs v-model="activeTab" class="w-full">
    <TabsList class="grid w-full grid-cols-3">
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="analytics">Analytics</TabsTrigger>
      <TabsTrigger value="reports">Reports</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">
      <p>Overview content goes here.</p>
    </TabsContent>
    <TabsContent value="analytics">
      <p>Analytics content goes here.</p>
    </TabsContent>
    <TabsContent value="reports">
      <p>Reports content goes here.</p>
    </TabsContent>
  </Tabs>
</template>
```

**Example 3 — Tabs with disabled trigger:**
```vue
<template>
  <Tabs default-value="tab1">
    <TabsList>
      <TabsTrigger value="tab1">Active</TabsTrigger>
      <TabsTrigger value="tab2" disabled>Disabled</TabsTrigger>
      <TabsTrigger value="tab3">Another</TabsTrigger>
    </TabsList>
    <TabsContent value="tab1">First tab content.</TabsContent>
    <TabsContent value="tab2">Second tab content (unreachable).</TabsContent>
    <TabsContent value="tab3">Third tab content.</TabsContent>
  </Tabs>
</template>
```

---
