---
title: "Avatar"
description: "User image display with AvatarImage and AvatarFallback sub-components, supports sizing and delayed fallback"
tags: [avatar, image, fallback, user, profile]
---

## Avatar

Displays a user image with a text fallback when the image is unavailable or loading. Built from multiple sub-components using Reka UI's Avatar primitive.

**Import:**
```ts
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
```

### Sub-components

| Component | Description |
|---|---|
| `Avatar` | Root container. Sets the size and shape (rounded-full by default). |
| `AvatarImage` | The `<img>` element. Automatically hides when the image fails to load. |
| `AvatarFallback` | Displayed when the image is loading or has failed. Typically shows initials. |

### Props — Avatar

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Additional CSS classes (use to control size) |
| `as` | `string \| Component` | `'span'` | HTML element to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### Props — AvatarImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | — | Image source URL |
| `alt` | `string` | — | Alt text for the image |

### Props — AvatarFallback

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay-ms` | `number` | `0` | Delay in ms before showing fallback (avoids flash for fast-loading images) |

### Example — basic usage:

```vue
<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
</script>

<template>
  <Avatar>
    <AvatarImage src="https://github.com/unovue.png" alt="@unovue" />
    <AvatarFallback>CN</AvatarFallback>
  </Avatar>
</template>
```

### Example — different sizes and fallback delay:

```vue
<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
</script>

<template>
  <div class="flex items-center gap-4">
    <!-- Small avatar -->
    <Avatar class="h-8 w-8">
      <AvatarImage src="/avatars/user1.jpg" alt="Alice" />
      <AvatarFallback class="text-xs">AL</AvatarFallback>
    </Avatar>

    <!-- Default avatar -->
    <Avatar>
      <AvatarImage src="/avatars/user2.jpg" alt="Bob" />
      <AvatarFallback>BO</AvatarFallback>
    </Avatar>

    <!-- Large avatar with delayed fallback -->
    <Avatar class="h-16 w-16">
      <AvatarImage src="/avatars/user3.jpg" alt="Carol" />
      <AvatarFallback :delay-ms="600" class="text-lg">CA</AvatarFallback>
    </Avatar>
  </div>
</template>
```

### Example — avatar group:

```vue
<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const users = [
  { name: 'Alice', src: '/avatars/alice.jpg', initials: 'AL' },
  { name: 'Bob', src: '/avatars/bob.jpg', initials: 'BO' },
  { name: 'Carol', src: '/avatars/carol.jpg', initials: 'CA' },
]
</script>

<template>
  <div class="flex -space-x-4">
    <Avatar
      v-for="user in users"
      :key="user.name"
      class="border-2 border-background"
    >
      <AvatarImage :src="user.src" :alt="user.name" />
      <AvatarFallback>{{ user.initials }}</AvatarFallback>
    </Avatar>
  </div>
</template>
```
