---
title: "NavigationMenu"
description: "Navigation menu — 8 sub-components. Dropdown with grid content panels. navigationMenuTriggerStyle() for standalone links. NuxtLink integration with as-child."
tags: [navigation-menu, nav, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink]
---

## NavigationMenu

A viewport-based navigation menu for top-level site navigation, supporting dropdown content panels with animations.

### Sub-components

| Component | Purpose |
|---|---|
| `NavigationMenu` | Root container |
| `NavigationMenuList` | Horizontal list of menu items |
| `NavigationMenuItem` | Individual menu item wrapper |
| `NavigationMenuTrigger` | Button that opens dropdown content |
| `NavigationMenuContent` | Dropdown panel content |
| `NavigationMenuLink` | Styled link inside content or as standalone item |
| `NavigationMenuIndicator` | Animated indicator showing active item |
| `NavigationMenuViewport` | Viewport container for content panels (handles animation) |

### Props

**NavigationMenu**

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `string` | `undefined` | Currently active item value |
| `delayDuration` | `number` | `200` | Delay before opening on hover (ms) |
| `skipDelayDuration` | `number` | `300` | Delay before closing when moving between items (ms) |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Menu orientation |

**NavigationMenuTrigger**

| Prop | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Disables the trigger |
| `asChild` | `boolean` | `false` | Render as child element |

**NavigationMenuLink**

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` | `boolean` | `false` | Active state (current page) |
| `asChild` | `boolean` | `false` | Render as child element |
| `href` | `string` | `undefined` | Link URL |

**NavigationMenuContent**

| Prop | Type | Default | Description |
|---|---|---|---|
| `forceMount` | `boolean` | `false` | Force mount content in DOM even when closed |

### Composition Pattern

```
NavigationMenu
  NavigationMenuList
    NavigationMenuItem
      NavigationMenuTrigger          --> opens content dropdown
      NavigationMenuContent          --> dropdown panel
        NavigationMenuLink [href]
    NavigationMenuItem
      NavigationMenuLink [href]      --> standalone link (no dropdown)
  NavigationMenuViewport             --> animated viewport container
```

### Example 1 — Basic navigation menu with dropdown

```vue
<script setup lang="ts">
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem,
  NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
  NavigationMenuViewport,
} from '@/components/ui/navigation-menu'
</script>

<template>
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Getting Started</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
            <li class="row-span-3">
              <NavigationMenuLink as-child>
                <a
                  class="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                  href="/"
                >
                  <div class="mb-2 mt-4 text-lg font-medium">My App</div>
                  <p class="text-sm leading-tight text-muted-foreground">
                    Beautifully designed components for Vue.
                  </p>
                </a>
              </NavigationMenuLink>
            </li>
            <li>
              <NavigationMenuLink as-child>
                <a href="/docs" class="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                  <div class="text-sm font-medium leading-none">Introduction</div>
                  <p class="line-clamp-2 text-sm leading-snug text-muted-foreground">
                    Re-usable components built with Reka UI and Tailwind CSS.
                  </p>
                </a>
              </NavigationMenuLink>
            </li>
            <li>
              <NavigationMenuLink as-child>
                <a href="/docs/installation" class="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground">
                  <div class="text-sm font-medium leading-none">Installation</div>
                  <p class="line-clamp-2 text-sm leading-snug text-muted-foreground">
                    How to install and set up your project.
                  </p>
                </a>
              </NavigationMenuLink>
            </li>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuTrigger>Components</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
            <li>
              <NavigationMenuLink as-child>
                <a href="/docs/components/alert-dialog" class="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent">
                  <div class="text-sm font-medium leading-none">Alert Dialog</div>
                  <p class="line-clamp-2 text-sm leading-snug text-muted-foreground">
                    A modal dialog for important confirmations.
                  </p>
                </a>
              </NavigationMenuLink>
            </li>
            <li>
              <NavigationMenuLink as-child>
                <a href="/docs/components/button" class="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent">
                  <div class="text-sm font-medium leading-none">Button</div>
                  <p class="line-clamp-2 text-sm leading-snug text-muted-foreground">
                    Displays a button or link styled as a button.
                  </p>
                </a>
              </NavigationMenuLink>
            </li>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>
```

### Example 2 — NavigationMenu with standalone links and NuxtLink

```vue
<script setup lang="ts">
import {
  NavigationMenu, NavigationMenuItem, NavigationMenuLink,
  NavigationMenuList, navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
</script>

<template>
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NuxtLink v-slot="{ isActive, href, navigate }" to="/docs" custom>
          <NavigationMenuLink
            :active="isActive"
            :href="href"
            :class="navigationMenuTriggerStyle()"
            @click="navigate"
          >
            Documentation
          </NavigationMenuLink>
        </NuxtLink>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuLink href="/about" :class="navigationMenuTriggerStyle()">
          About
        </NavigationMenuLink>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuLink href="/contact" :class="navigationMenuTriggerStyle()">
          Contact
        </NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>
```

### Important Notes

- Use `navigationMenuTriggerStyle()` utility function for standalone links that need to match the visual style of triggers.
- `NavigationMenuViewport` handles the animated viewport for content panels — it is included automatically by the NavigationMenu component in shadcn-vue.
- Content panels animate in/out and resize smoothly when switching between menu items.
- For Nuxt integration, use `NuxtLink` with `custom` and `v-slot` to get `isActive`, then pass it to `NavigationMenuLink`'s `:active` prop.
- This component is best suited for top-level site navigation, not for application menus (use Menubar instead).

---
