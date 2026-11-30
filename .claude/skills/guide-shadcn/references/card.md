---
title: "Card"
description: "Composed container with Header, Title, Description, Content, and Footer sub-components for grouping related content"
tags: [card, container, composition, layout, header, footer]
---

## Card

A composed container for grouping related content. Built from multiple sub-components.

**Import:**
```ts
import {
  Card, CardHeader, CardTitle, CardDescription,
  CardContent, CardFooter,
} from '@/components/ui/card'
```

### Sub-components

| Component | Description |
|---|---|
| `Card` | Root container. Renders a styled `<div>` with border, rounded corners, and shadow. |
| `CardHeader` | Top section containing title and description. Adds padding and flex column layout. |
| `CardTitle` | Heading element inside `CardHeader`. Renders as `<h3>`. |
| `CardDescription` | Muted description text inside `CardHeader`. |
| `CardContent` | Main body section with horizontal padding. |
| `CardFooter` | Bottom section with flex row layout for actions. |

### Props (all sub-components)

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Additional CSS classes to merge |
| `as` | `string \| Component` | varies | HTML element to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### Example — standard card with actions:

```vue
<script setup lang="ts">
import {
  Card, CardContent, CardDescription,
  CardFooter, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
</script>

<template>
  <Card class="w-[350px]">
    <CardHeader>
      <CardTitle>Create project</CardTitle>
      <CardDescription>Deploy your new project in one click.</CardDescription>
    </CardHeader>
    <CardContent>
      <form>
        <div class="grid w-full items-center gap-4">
          <div class="flex flex-col space-y-1.5">
            <label for="name">Name</label>
            <input id="name" placeholder="Name of your project" />
          </div>
        </div>
      </form>
    </CardContent>
    <CardFooter class="flex justify-between">
      <Button variant="outline">Cancel</Button>
      <Button>Deploy</Button>
    </CardFooter>
  </Card>
</template>
```

### Example — simple info card:

```vue
<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Total Revenue</CardTitle>
    </CardHeader>
    <CardContent>
      <div class="text-2xl font-bold">$45,231.89</div>
      <p class="text-xs text-muted-foreground">+20.1% from last month</p>
    </CardContent>
  </Card>
</template>
```

### Example — card without header (content only):

```vue
<script setup lang="ts">
import { Card, CardContent } from '@/components/ui/card'
</script>

<template>
  <Card>
    <CardContent class="pt-6">
      <p>A minimal card with only content and no header or footer.</p>
    </CardContent>
  </Card>
</template>
```
