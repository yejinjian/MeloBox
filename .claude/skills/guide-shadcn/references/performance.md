---
title: "Performance"
description: "Lazy loading with defineAsyncComponent + Skeleton fallback, Suspense, route-level lazy loading. Tree-shaking: import specific parts, component weight reference (5 categories). Loading states: 5 Skeleton patterns (list, card, table, form, dashboard)."
tags: [performance, lazy-loading, tree-shaking, skeleton, defineAsyncComponent, Suspense, bundle-size]
---

## 7. Performance -- Lazy Loading

### When to Lazy Load

| Component Type | Lazy Load? | Reason |
|---|---|---|
| DataTable | Yes | Heavy: TanStack Table + rendering logic |
| Calendar / DatePicker | Yes | Heavy: date computation + large DOM |
| Command (cmdk palette) | Yes | Heavy: search + filtering logic |
| Chart (Area/Bar/Donut/Line) | Yes | Heavy: Unovis library dependency |
| Carousel | Yes | Heavy: Embla Carousel library |
| Stepper | Depends | Medium weight; lazy load if many steps with heavy content |
| Rich text editor | Yes | Heavy: editor framework |
| Button, Input, Label, Kbd | No | Lightweight, used immediately |
| Card, Badge, Avatar, Spinner | No | Lightweight, often above the fold |
| Empty, Item, ButtonGroup | No | Lightweight structural components |
| Dialog, Sheet | Depends | Lazy load if content is heavy; shell is light |

### defineAsyncComponent with Skeleton Fallback

```vue
<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { Skeleton } from '@/components/ui/skeleton'

const DataTable = defineAsyncComponent({
  loader: () => import('@/components/DataTable.vue'),
  loadingComponent: Skeleton,
  delay: 200, // Show loading after 200ms to avoid flash
  timeout: 10000, // Timeout after 10s
})

const Calendar = defineAsyncComponent({
  loader: () => import('@/components/ui/calendar/Calendar.vue'),
  loadingComponent: Skeleton,
})

const CommandPalette = defineAsyncComponent({
  loader: () => import('@/components/CommandPalette.vue'),
  loadingComponent: Skeleton,
})
</script>

<template>
  <DataTable :data="items" :columns="columns" />
</template>
```

### Suspense with Custom Fallback

```vue
<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { Skeleton } from '@/components/ui/skeleton'

const HeavyChart = defineAsyncComponent(() =>
  import('@/components/HeavyChart.vue')
)
</script>

<template>
  <Suspense>
    <HeavyChart :data="chartData" />
    <template #fallback>
      <div class="space-y-4">
        <Skeleton class="h-6 w-48" />
        <Skeleton class="h-[300px] w-full" />
        <div class="flex gap-4">
          <Skeleton class="h-4 w-20" />
          <Skeleton class="h-4 w-20" />
          <Skeleton class="h-4 w-20" />
        </div>
      </div>
    </template>
  </Suspense>
</template>
```

### Route-level Lazy Loading

```typescript
// router/index.ts
const routes = [
  {
    path: '/dashboard',
    component: () => import('@/views/DashboardView.vue'), // lazy loaded
  },
  {
    path: '/settings',
    component: () => import('@/views/SettingsView.vue'), // lazy loaded
  },
  {
    path: '/admin/data',
    component: () => import('@/views/AdminDataView.vue'), // lazy loaded (heavy DataTable)
  },
]
```

---

## 8. Performance -- Tree-shaking

### Import Patterns

**Correct -- import specific parts:**
```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
```

**Incorrect -- barrel imports kill tree-shaking:**
```typescript
// WRONG: Imports everything, no tree-shaking
import * as UI from '@/components/ui'

// WRONG: Re-exporting everything from a barrel file
// components/ui/index.ts
export * from './button'
export * from './card'
export * from './dialog'
export * from './dropdown-menu'
// ... every component loaded regardless of use
```

### Component Weight Reference

| Category | Components | Relative Weight | Notes |
|---|---|---|---|
| Light | Button, Badge, Label, Separator, Avatar, AspectRatio, Kbd, Spinner, Empty, Item, ButtonGroup, InputGroup | Small | Use directly, no lazy loading needed |
| Medium | Card, Alert, Input, Textarea, Checkbox, Switch, RadioGroup, Select, Tooltip, Stepper | Small-Medium | Generally safe to import directly |
| Heavy | Dialog, Sheet, AlertDialog, Popover, DropdownMenu, ContextMenu, NavigationMenu | Medium | Include Reka UI primitives; lazy load if not immediately visible |
| Very Heavy | DataTable (TanStack Table), Calendar, RangeCalendar, Command, Combobox | Large | Always consider lazy loading; include sub-dependencies |
| External | Chart (Unovis), Carousel (Embla), RichTextEditor, CodeEditor | Very Large | Always lazy load; heavy third-party dependencies |

### Bundle Impact

```typescript
// CORRECT: Only Dialog code is included in the bundle for this page
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
} from '@/components/ui/dialog'

// INCORRECT: All components loaded even if only Dialog is used
import {
  Dialog,
  Button,
  Card,
  Table,
  Command,
  Calendar,
} from '@/components/ui' // barrel import
```

---

## 9. Performance -- Loading States

Always show Skeleton placeholders during async operations. Match the Skeleton layout to the expected content shape.

### Skeleton Patterns

**List skeleton:**
```vue
<template>
  <div v-if="isPending" class="space-y-3">
    <div v-for="i in 5" :key="i" class="flex items-center gap-4">
      <Skeleton class="h-10 w-10 rounded-full" />
      <div class="space-y-2 flex-1">
        <Skeleton class="h-4 w-3/4" />
        <Skeleton class="h-3 w-1/2" />
      </div>
    </div>
  </div>
  <div v-else>
    <div v-for="user in users" :key="user.id" class="flex items-center gap-4">
      <Avatar>
        <AvatarImage :src="user.avatar" />
        <AvatarFallback>{{ user.initials }}</AvatarFallback>
      </Avatar>
      <div>
        <p class="font-medium">{{ user.name }}</p>
        <p class="text-sm text-muted-foreground">{{ user.email }}</p>
      </div>
    </div>
  </div>
</template>
```

**Card skeleton:**
```vue
<template>
  <Card v-if="isPending">
    <CardHeader>
      <Skeleton class="h-6 w-48" />
      <Skeleton class="h-4 w-72" />
    </CardHeader>
    <CardContent class="space-y-4">
      <Skeleton class="h-[200px] w-full rounded-md" />
      <div class="space-y-2">
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-5/6" />
        <Skeleton class="h-4 w-4/6" />
      </div>
    </CardContent>
  </Card>
  <Card v-else>
    <!-- actual card content -->
  </Card>
</template>
```

**Table skeleton:**
```vue
<template>
  <div v-if="isPending">
    <!-- Table header -->
    <div class="flex gap-4 border-b pb-3 mb-3">
      <Skeleton class="h-4 w-[200px]" />
      <Skeleton class="h-4 w-[150px]" />
      <Skeleton class="h-4 w-[100px]" />
      <Skeleton class="h-4 w-[120px]" />
    </div>
    <!-- Table rows -->
    <div v-for="i in 8" :key="i" class="flex gap-4 py-3 border-b">
      <Skeleton class="h-4 w-[200px]" />
      <Skeleton class="h-4 w-[150px]" />
      <Skeleton class="h-4 w-[100px]" />
      <Skeleton class="h-4 w-[120px]" />
    </div>
  </div>
  <DataTable v-else :data="data" :columns="columns" />
</template>
```

**Form skeleton:**
```vue
<template>
  <div v-if="isPending" class="space-y-6">
    <div class="space-y-2">
      <Skeleton class="h-4 w-20" />  <!-- label -->
      <Skeleton class="h-10 w-full" />  <!-- input -->
    </div>
    <div class="space-y-2">
      <Skeleton class="h-4 w-24" />  <!-- label -->
      <Skeleton class="h-10 w-full" />  <!-- input -->
    </div>
    <div class="space-y-2">
      <Skeleton class="h-4 w-28" />  <!-- label -->
      <Skeleton class="h-24 w-full" />  <!-- textarea -->
    </div>
    <Skeleton class="h-10 w-24" />  <!-- submit button -->
  </div>
  <form v-else @submit="onSubmit" class="space-y-6">
    <!-- actual form fields -->
  </form>
</template>
```

**Dashboard page skeleton (composite):**
```vue
<template>
  <div v-if="isPending" class="space-y-6">
    <!-- Page header -->
    <div class="space-y-2">
      <Skeleton class="h-8 w-48" />
      <Skeleton class="h-4 w-96" />
    </div>

    <!-- Stats cards row -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card v-for="i in 4" :key="i">
        <CardHeader class="pb-2">
          <Skeleton class="h-4 w-24" />
        </CardHeader>
        <CardContent>
          <Skeleton class="h-8 w-16" />
          <Skeleton class="h-3 w-32 mt-2" />
        </CardContent>
      </Card>
    </div>

    <!-- Chart area -->
    <Card>
      <CardHeader>
        <Skeleton class="h-6 w-36" />
      </CardHeader>
      <CardContent>
        <Skeleton class="h-[300px] w-full" />
      </CardContent>
    </Card>
  </div>
  <div v-else>
    <!-- actual dashboard content -->
  </div>
</template>
```
