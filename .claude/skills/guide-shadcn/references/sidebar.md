---
title: "Sidebar"
description: "Full layout system — 20+ sub-components (SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset, SidebarGroup). Collapsible submenu, icon menu."
tags: [sidebar, layout, SidebarProvider, SidebarInset, SidebarMenu, navigation]
---

## Sidebar (Full Layout System)

A comprehensive layout system for building app sidebars with collapsible groups, nested menus, and responsive behavior.

### Sub-components

| Component | Purpose |
|---|---|
| `SidebarProvider` | **Required root wrapper.** Provides sidebar context (open state, toggle) to all children |
| `Sidebar` | The sidebar container itself |
| `SidebarHeader` | Top section of the sidebar (logo, app name) |
| `SidebarContent` | Scrollable middle section — contains groups |
| `SidebarFooter` | Bottom section (user info, settings) |
| `SidebarGroup` | Logical grouping of menu items |
| `SidebarGroupLabel` | Heading text for a group |
| `SidebarGroupContent` | Wrapper for menu items within a group |
| `SidebarGroupAction` | Action button aligned to the right of a group label |
| `SidebarMenu` | `<ul>` container for menu items |
| `SidebarMenuItem` | `<li>` wrapper for a single menu entry |
| `SidebarMenuButton` | Clickable button/link inside a menu item |
| `SidebarMenuAction` | Secondary action (e.g., kebab menu) on a menu item |
| `SidebarMenuBadge` | Badge displayed on a menu item |
| `SidebarMenuSub` | Nested submenu container |
| `SidebarMenuSubItem` | Item inside a submenu |
| `SidebarMenuSubButton` | Button inside a submenu item |
| `SidebarTrigger` | Toggle button to open/close the sidebar |
| `SidebarRail` | Narrow hover rail for collapsed sidebar |
| `SidebarInset` | Main content wrapper that adjusts for sidebar width |
| `SidebarSeparator` | Visual divider |
| `SidebarInput` | Styled input for use in sidebar (e.g., search) |

### Props

**SidebarProvider**

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultOpen` | `boolean` | `true` | Initial open state |
| `open` | `boolean` | `undefined` | Controlled open state (v-model:open) |

**Sidebar**

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `'left' \| 'right'` | `'left'` | Which side the sidebar appears |
| `variant` | `'sidebar' \| 'floating' \| 'inset'` | `'sidebar'` | Visual style variant |
| `collapsible` | `'offcanvas' \| 'icon' \| 'none'` | `'offcanvas'` | Collapse behavior |

**SidebarMenuButton**

| Prop | Type | Default | Description |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render as child element (for router links) |
| `isActive` | `boolean` | `false` | Active/highlighted state |
| `tooltip` | `string \| object` | `undefined` | Tooltip text shown when sidebar is collapsed to icon mode |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | Button size |

**SidebarMenuSubButton**

| Prop | Type | Default | Description |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render as child element |
| `isActive` | `boolean` | `false` | Active state |
| `size` | `'sm' \| 'md'` | `'md'` | Button size |

### Composition Pattern (Full Layout)

```
SidebarProvider [defaultOpen]
  Sidebar [side, variant, collapsible]
    SidebarHeader
      SidebarMenu
        SidebarMenuItem
          SidebarMenuButton [asChild]
    SidebarContent
      SidebarGroup
        SidebarGroupLabel
        SidebarGroupAction (optional)
        SidebarGroupContent
          SidebarMenu
            SidebarMenuItem
              SidebarMenuButton [asChild, isActive, tooltip]
              SidebarMenuAction (optional)
              SidebarMenuBadge (optional)
              SidebarMenuSub (optional, for nested)
                SidebarMenuSubItem
                  SidebarMenuSubButton [asChild, isActive]
      SidebarSeparator (optional)
      SidebarGroup ...
    SidebarFooter
      SidebarMenu
        SidebarMenuItem
          SidebarMenuButton
    SidebarRail (optional)
  SidebarInset
    header
      SidebarTrigger
    main content (slot / RouterView)
```

### Example 1 — Basic sidebar with icon menu

```vue
<!-- AppSidebar.vue -->
<script setup lang="ts">
import { Calendar, Home, Inbox, Search, Settings } from 'lucide-vue-next'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from '@/components/ui/sidebar'

const items = [
  { title: 'Home', url: '/', icon: Home },
  { title: 'Inbox', url: '/inbox', icon: Inbox },
  { title: 'Calendar', url: '/calendar', icon: Calendar },
  { title: 'Search', url: '/search', icon: Search },
  { title: 'Settings', url: '/settings', icon: Settings },
]
</script>

<template>
  <Sidebar>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Application</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem v-for="item in items" :key="item.title">
              <SidebarMenuButton as-child>
                <a :href="item.url">
                  <component :is="item.icon" />
                  <span>{{ item.title }}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
</template>
```

### Example 2 — Full app layout with sidebar, trigger, and inset

```vue
<!-- App.vue or layout component -->
<script setup lang="ts">
import AppSidebar from '@/components/AppSidebar.vue'
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <header class="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 h-4" />
        <span class="font-semibold">Dashboard</span>
      </header>
      <main class="flex-1 p-4">
        <RouterView />
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
```

### Example 3 — Sidebar with collapsible nested submenu and footer

```vue
<script setup lang="ts">
import { ChevronRight, Home, FileText, Settings, User, LogOut } from 'lucide-vue-next'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
  SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
  SidebarRail, SidebarSeparator,
} from '@/components/ui/sidebar'
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from '@/components/ui/collapsible'

const docsItems = [
  { title: 'Introduction', url: '/docs/intro' },
  { title: 'Getting Started', url: '/docs/start' },
  { title: 'API Reference', url: '/docs/api' },
]
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" as-child>
            <a href="/">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                A
              </div>
              <div class="flex flex-col gap-0.5 leading-none">
                <span class="font-semibold">My App</span>
                <span class="text-xs">v1.0.0</span>
              </div>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Navigation</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton as-child is-active tooltip="Home">
                <a href="/"><Home class="size-4" /><span>Home</span></a>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <!-- Collapsible submenu -->
            <Collapsible as-child>
              <SidebarMenuItem>
                <CollapsibleTrigger as-child>
                  <SidebarMenuButton tooltip="Documentation">
                    <FileText class="size-4" />
                    <span>Documentation</span>
                    <ChevronRight class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem v-for="doc in docsItems" :key="doc.title">
                      <SidebarMenuSubButton as-child>
                        <a :href="doc.url">{{ doc.title }}</a>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarSeparator />

      <SidebarGroup>
        <SidebarGroupLabel>Settings</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton as-child tooltip="Settings">
                <a href="/settings"><Settings class="size-4" /><span>Settings</span></a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <User class="size-4" />
            <span>John Doe</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <LogOut class="size-4" />
            <span>Log out</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>
```

### Important Notes

- `SidebarProvider` **must** wrap both the `Sidebar` and the main content area. It provides the open/closed state context.
- Use `SidebarInset` as the main content wrapper — it automatically adjusts padding/margin for the sidebar width.
- `SidebarTrigger` must be placed **outside** the `Sidebar` but **inside** `SidebarProvider`.
- `collapsible="icon"` collapses the sidebar to show only icons. Add `tooltip` to `SidebarMenuButton` to show labels on hover when collapsed.
- `SidebarRail` adds a narrow hover target at the sidebar edge for re-expanding a collapsed sidebar.
- For collapsible sub-menus, wrap with `Collapsible` / `CollapsibleTrigger` / `CollapsibleContent` from `@/components/ui/collapsible`.
- Use `as-child` (not `asChild`) on `SidebarMenuButton` when wrapping a `<RouterLink>` or `<a>` tag.

**Incorrect — SidebarProvider missing:**
```vue
<!-- Will not work — sidebar has no context -->
<template>
  <Sidebar>...</Sidebar>
  <main>...</main>
</template>
```

**Correct — SidebarProvider wrapping both:**
```vue
<template>
  <SidebarProvider>
    <Sidebar>...</Sidebar>
    <SidebarInset>
      <main>...</main>
    </SidebarInset>
  </SidebarProvider>
</template>
```

---
