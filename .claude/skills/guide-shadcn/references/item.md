---
title: "Item"
description: "Generic list item component for building structured lists with leading icons, titles, descriptions, and trailing content."
tags: [item, list-item, list, structured]
---

# Item

A generic, composable list item component for building structured lists. Provides slots for leading content (icon/avatar), title, description, and trailing content (badges, buttons, etc.).

**Install:**

```bash
npx shadcn-vue@latest add item
```

## Sub-components

| Component | Description |
|---|---|
| `Item` | Root container, renders as a flex row |
| `ItemContent` | Main text area (title + description) |
| `ItemTitle` | Title text |
| `ItemDescription` | Description/subtitle text |
| `ItemIcon` | Leading icon/avatar slot |
| `ItemAction` | Trailing action area |

**Import:**

```ts
import {
  Item,
  ItemAction,
  ItemContent,
  ItemDescription,
  ItemIcon,
  ItemTitle,
} from '@/components/ui/item'
```

## Example 1 — Basic List

```vue
<script setup lang="ts">
import {
  Item, ItemContent, ItemDescription, ItemIcon, ItemTitle,
} from '@/components/ui/item'
import { Mail, Bell, Settings } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-1">
    <Item>
      <ItemIcon>
        <Mail class="h-4 w-4" />
      </ItemIcon>
      <ItemContent>
        <ItemTitle>Messages</ItemTitle>
        <ItemDescription>View your messages</ItemDescription>
      </ItemContent>
    </Item>
    <Item>
      <ItemIcon>
        <Bell class="h-4 w-4" />
      </ItemIcon>
      <ItemContent>
        <ItemTitle>Notifications</ItemTitle>
        <ItemDescription>Manage notification preferences</ItemDescription>
      </ItemContent>
    </Item>
    <Item>
      <ItemIcon>
        <Settings class="h-4 w-4" />
      </ItemIcon>
      <ItemContent>
        <ItemTitle>Settings</ItemTitle>
        <ItemDescription>Configure your account</ItemDescription>
      </ItemContent>
    </Item>
  </div>
</template>
```

## Example 2 — With Trailing Action

```vue
<script setup lang="ts">
import {
  Item, ItemAction, ItemContent, ItemDescription, ItemIcon, ItemTitle,
} from '@/components/ui/item'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, ChevronRight } from 'lucide-vue-next'
</script>

<template>
  <Item>
    <ItemIcon>
      <FileText class="h-4 w-4" />
    </ItemIcon>
    <ItemContent>
      <ItemTitle>Design Spec</ItemTitle>
      <ItemDescription>Updated 2 hours ago</ItemDescription>
    </ItemContent>
    <ItemAction>
      <Badge variant="secondary">Draft</Badge>
      <Button variant="ghost" size="icon">
        <ChevronRight class="h-4 w-4" />
      </Button>
    </ItemAction>
  </Item>
</template>
```

## Example 3 — With Avatar

```vue
<script setup lang="ts">
import {
  Item, ItemAction, ItemContent, ItemDescription, ItemIcon, ItemTitle,
} from '@/components/ui/item'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Item>
    <ItemIcon>
      <Avatar class="h-8 w-8">
        <AvatarImage src="/avatars/user.jpg" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    </ItemIcon>
    <ItemContent>
      <ItemTitle>Jane Doe</ItemTitle>
      <ItemDescription>jane@example.com</ItemDescription>
    </ItemContent>
    <ItemAction>
      <Button variant="outline" size="sm">Follow</Button>
    </ItemAction>
  </Item>
</template>
```

---
