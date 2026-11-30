---
title: Theming & Styling
description: "CSS variables in OKLCH format for light/dark mode. CVA (class-variance-authority) for component variants and sizes. Button variants: default, destructive, outline, secondary, ghost, link. Sizes: default, sm, lg, icon. cn() utility for class merging. Tailwind for layout, CSS variables for colors. Dark mode via .dark class + @vueuse/core useColorMode."
tags: [css-variables, oklch, dark-mode, cva, variants, theming, button, styling, radius, cn-utility, tailwind, sidebar, chart-colors]
---

# Theming & Styling

All colors use CSS variables in OKLCH format. Dark mode via `.dark` class. Component variants via CVA (class-variance-authority). Class merging via `cn()` utility. Never hardcode colors.

## Directive

Use ONLY shadcn-vue semantic color classes mapped to CSS variables. Never use hardcoded hex, rgb, hsl, oklch, or Tailwind palette colors (e.g. `bg-blue-500`). shadcn-vue colors adapt automatically to light/dark mode via CSS variables.

---

## 1. CSS Variables System

### Color Variables

| CSS Variable | Light Default | Dark Default | Description |
|---|---|---|---|
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Page/app background |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Default text color |
| `--card` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Card background |
| `--card-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Card text color |
| `--popover` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Popover/dropdown background |
| `--popover-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Popover text color |
| `--primary` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | Primary actions, links |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` | Text on primary background |
| `--secondary` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Secondary/subtle actions |
| `--secondary-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | Text on secondary background |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Muted/disabled backgrounds |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` | Muted/placeholder text |
| `--accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Hover/highlight backgrounds |
| `--accent-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | Text on accent background |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.396 0.141 25.723)` | Destructive/danger actions |
| `--destructive-foreground` | `oklch(0.577 0.245 27.325)` | `oklch(0.637 0.237 25.331)` | Text on destructive background |
| `--border` | `oklch(0.922 0 0)` | `oklch(0.269 0 0)` | Default border color |
| `--input` | `oklch(0.922 0 0)` | `oklch(0.269 0 0)` | Input field borders |
| `--ring` | `oklch(0.708 0 0)` | `oklch(0.439 0 0)` | Focus ring color |

### Chart Variables

| CSS Variable | Light Default | Dark Default | Description |
|---|---|---|---|
| `--chart-1` | `oklch(0.646 0.222 41.116)` | `oklch(0.488 0.243 264.376)` | Chart color 1 |
| `--chart-2` | `oklch(0.6 0.118 184.704)` | `oklch(0.696 0.17 162.48)` | Chart color 2 |
| `--chart-3` | `oklch(0.398 0.07 227.392)` | `oklch(0.769 0.188 70.08)` | Chart color 3 |
| `--chart-4` | `oklch(0.828 0.189 84.429)` | `oklch(0.627 0.265 303.9)` | Chart color 4 |
| `--chart-5` | `oklch(0.769 0.188 70.08)` | `oklch(0.645 0.246 16.439)` | Chart color 5 |

### Sidebar Variables

| CSS Variable | Light Default | Dark Default | Description |
|---|---|---|---|
| `--sidebar` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` | Sidebar background |
| `--sidebar-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Sidebar text color |
| `--sidebar-primary` | `oklch(0.205 0 0)` | `oklch(0.488 0.243 264.376)` | Sidebar primary color |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.985 0 0)` | Sidebar primary text |
| `--sidebar-accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Sidebar accent/hover |
| `--sidebar-accent-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | Sidebar accent text |
| `--sidebar-border` | `oklch(0.922 0 0)` | `oklch(0.269 0 0)` | Sidebar border color |
| `--sidebar-ring` | `oklch(0.708 0 0)` | `oklch(0.439 0 0)` | Sidebar focus ring |

### Layout Variables

| CSS Variable | Default | Description |
|---|---|---|
| `--radius` | `0.625rem` | Base border radius |

Radius is computed at multiple scales via `@theme inline`:

| Tailwind Token | Computed Value | Usage |
|---|---|---|
| `--radius-sm` | `calc(var(--radius) - 4px)` | Small elements (badges, toggles) |
| `--radius-md` | `calc(var(--radius) - 2px)` | Medium elements (inputs, selects) |
| `--radius-lg` | `var(--radius)` | Large elements (cards, dialogs) |
| `--radius-xl` | `calc(var(--radius) + 4px)` | Extra large elements |

### OKLCH Format

OKLCH stands for Lightness, Chroma, Hue in the OKLab perceptual color space: `oklch(L C H)`.

- **L** (Lightness): 0 = black, 1 = white
- **C** (Chroma): 0 = gray, higher = more saturated
- **H** (Hue): 0-360 degree color wheel

Neutral grays use `oklch(L 0 0)` (zero chroma, zero hue). Chromatic colors include all three values, e.g. `oklch(0.577 0.245 27.325)` for destructive red.

### Full CSS File Structure

```css
/* assets/css/main.css */
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.646 0.222 41.116);
  --chart-2: oklch(0.6 0.118 184.704);
  --chart-3: oklch(0.398 0.07 227.392);
  --chart-4: oklch(0.828 0.189 84.429);
  --chart-5: oklch(0.769 0.188 70.08);
  --radius: 0.625rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.145 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.145 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.985 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.396 0.141 25.723);
  --destructive-foreground: oklch(0.637 0.237 25.331);
  --border: oklch(0.269 0 0);
  --input: oklch(0.269 0 0);
  --ring: oklch(0.439 0 0);
  --chart-1: oklch(0.488 0.243 264.376);
  --chart-2: oklch(0.696 0.17 162.48);
  --chart-3: oklch(0.769 0.188 70.08);
  --chart-4: oklch(0.627 0.265 303.9);
  --chart-5: oklch(0.645 0.246 16.439);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(0.269 0 0);
  --sidebar-ring: oklch(0.439 0 0);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

---

## 2. Color Usage Rules

### Semantic Color Classes

| Semantic Name | Background Class | Text Class | When to Use |
|---|---|---|---|
| background | `bg-background` | — | Page/app background |
| foreground | — | `text-foreground` | Default body text |
| card | `bg-card` | `text-card-foreground` | Card surfaces |
| popover | `bg-popover` | `text-popover-foreground` | Dropdowns, popovers, tooltips |
| primary | `bg-primary` | `text-primary-foreground` | Primary buttons, links, CTAs |
| secondary | `bg-secondary` | `text-secondary-foreground` | Secondary/subtle buttons |
| muted | `bg-muted` | `text-muted-foreground` | Disabled states, placeholders, helper text |
| accent | `bg-accent` | `text-accent-foreground` | Hover states, highlighted items |
| destructive | `bg-destructive` | `text-destructive-foreground` | Delete, danger, error actions |

### Border and Ring Classes

| Class | CSS Variable | When to Use |
|---|---|---|
| `border-border` | `--border` | Default borders on cards, dividers |
| `border-input` | `--input` | Input field borders |
| `ring-ring` | `--ring` | Focus rings on interactive elements |
| `outline-ring/50` | `--ring` at 50% opacity | Default outline for all elements |

### Foreground-as-Text Pattern

Use the `-foreground` variant as text color when the element has the corresponding background:

```vue
<!-- bg-primary needs text-primary-foreground for contrast -->
<div class="bg-primary text-primary-foreground">Primary action</div>

<!-- bg-muted needs text-muted-foreground for readable subdued text -->
<p class="text-muted-foreground">Helper text below an input</p>

<!-- bg-destructive needs text-destructive-foreground -->
<div class="bg-destructive text-destructive-foreground">Error banner</div>
```

### Correct Usage

```vue
<!-- Correct: semantic CSS variable classes -->
<Card class="bg-card text-card-foreground">
  <CardHeader>
    <CardTitle class="text-foreground">Dashboard</CardTitle>
    <CardDescription class="text-muted-foreground">Overview of your account</CardDescription>
  </CardHeader>
  <CardContent>
    <Button class="bg-primary text-primary-foreground">Save</Button>
    <Button variant="secondary">Cancel</Button>
  </CardContent>
</Card>

<!-- Correct: border and ring usage -->
<Input class="border-input focus-visible:ring-ring" />

<!-- Correct: using opacity modifiers with semantic colors -->
<div class="bg-primary/10 text-primary">Subtle primary tint</div>
```

### Incorrect Usage

```vue
<!-- WRONG: hardcoded colors break theming and dark mode -->
<div style="background: #ffffff; color: #333333;">Hardcoded</div>
<div class="bg-blue-500 text-white">Tailwind palette color</div>
<div class="bg-[hsl(200,50%,50%)]">Arbitrary HSL value</div>
<div class="text-gray-600">Tailwind gray instead of text-muted-foreground</div>
<div class="border-gray-200">Tailwind gray instead of border-border</div>

<!-- WRONG: dynamic class interpolation -->
<div :class="`bg-${color}-500`">Dynamic Tailwind color</div>

<!-- CORRECT alternatives -->
<div class="bg-background text-foreground">Uses theme background</div>
<div class="bg-primary text-primary-foreground">Uses theme primary</div>
<div class="text-muted-foreground">Uses theme muted text</div>
<div class="border-border">Uses theme border</div>
```

---

## 3. CVA (class-variance-authority)

### What CVA Does

CVA (class-variance-authority) is the pattern used by all shadcn-vue components to define variant-based styling. It creates a function that returns the correct CSS classes based on variant props.

### cva() Function Signature

```typescript
import { cva, type VariantProps } from 'class-variance-authority'

const componentVariants = cva(
  baseClasses,       // string: classes applied to ALL variants
  {
    variants: {      // object: named variant groups
      variantName: {
        optionA: 'classes-for-option-a',
        optionB: 'classes-for-option-b',
      },
    },
    compoundVariants: [  // array (optional): classes when multiple variants match
      {
        variantName: 'optionA',
        anotherVariant: 'optionX',
        class: 'compound-classes',
      },
    ],
    defaultVariants: {   // object: defaults when no prop is passed
      variantName: 'optionA',
    },
  }
)
```

### Full Button Variants Example

This is the actual CVA pattern used in the shadcn-vue Button component:

```typescript
import { cva, type VariantProps } from 'class-variance-authority'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type ButtonVariants = VariantProps<typeof buttonVariants>

export { buttonVariants, type ButtonVariants }
```

### Button Variant Reference

| Variant | Classes | Visual |
|---|---|---|
| `default` | `bg-primary text-primary-foreground hover:bg-primary/90` | Solid primary button |
| `destructive` | `bg-destructive text-destructive-foreground hover:bg-destructive/90` | Red danger button |
| `outline` | `border border-input bg-background hover:bg-accent hover:text-accent-foreground` | Bordered, transparent |
| `secondary` | `bg-secondary text-secondary-foreground hover:bg-secondary/80` | Subtle secondary |
| `ghost` | `hover:bg-accent hover:text-accent-foreground` | No background until hover |
| `link` | `text-primary underline-offset-4 hover:underline` | Looks like a text link |

### Button Size Reference

| Size | Classes | Visual |
|---|---|---|
| `default` | `h-10 px-4 py-2` | Standard button |
| `sm` | `h-9 rounded-md px-3` | Compact button |
| `lg` | `h-11 rounded-md px-8` | Large button |
| `icon` | `h-10 w-10` | Square icon-only button |

### Button Usage

```vue
<Button>Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>
<Button variant="destructive" size="lg">Delete Account</Button>
<Button variant="outline" size="sm">Small Outline</Button>
<Button variant="ghost" size="icon"><Icon icon="radix-icons:cross-2" /></Button>
```

### Creating Custom CVA Variants

To create your own CVA-based component:

```typescript
// lib/variants/badge.ts
import { cva, type VariantProps } from 'class-variance-authority'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
        secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
        outline: 'text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type BadgeVariants = VariantProps<typeof badgeVariants>

export { badgeVariants, type BadgeVariants }
```

### Using CVA Variants in a Vue Component

```vue
<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'
import { badgeVariants, type BadgeVariants } from '@/lib/variants/badge'

const props = defineProps<{
  variant?: BadgeVariants['variant']
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div :class="cn(badgeVariants({ variant }), props.class)">
    <slot />
  </div>
</template>
```

---

## 4. Tailwind Integration

### Responsibility Split

| Concern | Tool | Examples |
|---|---|---|
| Colors | CSS variables via `@theme inline` | `bg-primary`, `text-foreground`, `border-border` |
| Layout | Tailwind utilities | `flex`, `grid`, `grid-cols-2`, `items-center` |
| Spacing | Tailwind utilities | `p-4`, `gap-4`, `mt-6`, `space-y-2` |
| Sizing | Tailwind utilities | `w-full`, `h-10`, `max-w-md`, `min-h-screen` |
| Typography | Tailwind utilities | `text-sm`, `font-medium`, `leading-tight` |
| Responsive | Tailwind breakpoints | `md:flex`, `lg:grid-cols-3`, `sm:hidden` |
| Borders | CSS variables for color, Tailwind for width | `border border-border`, `rounded-lg` |
| Animations | tw-animate-css + Tailwind | `transition-colors`, animation classes |
| Component variants | CVA | `variant="destructive"`, `size="lg"` |
| Dark mode colors | CSS variables (automatic) | Same classes, values swap via `.dark` |

### cn() Utility Function

The `cn()` function merges Tailwind classes intelligently using `tailwind-merge` and `clsx`. It is defined in `lib/utils.ts`:

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Why cn() matters:** It prevents Tailwind class conflicts. Without it, `"px-4 px-6"` would apply both; with `cn()`, the last one wins.

```typescript
cn('px-4 py-2', 'px-6')          // => 'py-2 px-6'
cn('bg-primary', props.class)     // => merges user's class override correctly
cn('text-sm', condition && 'font-bold') // => conditional classes
```

### Adding Custom Classes to shadcn Components

All shadcn-vue components accept a `class` prop that merges with internal classes via `cn()`:

```vue
<!-- Add Tailwind layout classes to shadcn components -->
<Card class="w-full max-w-md mx-auto">
  <CardContent class="p-8 space-y-4">
    <Input class="w-full" placeholder="Email" />
    <Button class="w-full">Submit</Button>
  </CardContent>
</Card>

<!-- Override internal spacing/sizing -->
<Badge class="text-base px-4 py-1">Large Badge</Badge>

<!-- Responsive classes on shadcn components -->
<Dialog>
  <DialogContent class="sm:max-w-lg md:max-w-2xl">
    <DialogHeader>
      <DialogTitle>Responsive Dialog</DialogTitle>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

---

## 5. Dark Mode

### How It Works

Dark mode is driven by the `.dark` class on the `<html>` element. When `.dark` is present, all CSS variables swap to their dark values automatically. The `@custom-variant dark (&:is(.dark *));` directive in CSS enables the `dark:` Tailwind prefix.

No component code changes are needed -- the same `bg-primary`, `text-foreground`, etc. classes produce different colors in light vs dark mode.

### Theme Toggle with @vueuse/core (Vite/SPA)

```vue
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useColorMode } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const mode = useColorMode()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline" size="icon">
        <Icon
          icon="radix-icons:sun"
          class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
        />
        <Icon
          icon="radix-icons:moon"
          class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
        />
        <span class="sr-only">Toggle theme</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem @click="mode = 'light'">Light</DropdownMenuItem>
      <DropdownMenuItem @click="mode = 'dark'">Dark</DropdownMenuItem>
      <DropdownMenuItem @click="mode = 'auto'">System</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

### Theme Toggle with @nuxtjs/color-mode (Nuxt)

```vue
<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const colorMode = useColorMode()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline" size="icon">
        <Icon
          icon="radix-icons:sun"
          class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
        />
        <Icon
          icon="radix-icons:moon"
          class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
        />
        <span class="sr-only">Toggle theme</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem @click="colorMode.preference = 'light'">Light</DropdownMenuItem>
      <DropdownMenuItem @click="colorMode.preference = 'dark'">Dark</DropdownMenuItem>
      <DropdownMenuItem @click="colorMode.preference = 'system'">System</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

### Using dark: Prefix for Non-Variable Styles

For styles that are not color-based (e.g. shadows, opacity), use the `dark:` Tailwind prefix:

```vue
<div class="shadow-sm dark:shadow-none">Shadow in light, none in dark</div>
<div class="opacity-80 dark:opacity-100">Different opacity per mode</div>
```

---

## 6. Styling Rules Table

### Decision Matrix

| Need | Solution | Example |
|---|---|---|
| Background color | CSS variable class | `bg-primary`, `bg-card`, `bg-muted` |
| Text color | CSS variable class | `text-foreground`, `text-muted-foreground` |
| Border color | CSS variable class | `border-border`, `border-input` |
| Focus ring | CSS variable class | `ring-ring`, `outline-ring/50` |
| Component variant | CVA variant prop | `variant="destructive"`, `variant="outline"` |
| Component size | CVA size prop | `size="sm"`, `size="lg"`, `size="icon"` |
| Layout | Tailwind utility | `flex`, `grid`, `items-center`, `justify-between` |
| Spacing | Tailwind utility | `p-4`, `gap-4`, `mt-6`, `space-y-2` |
| Sizing | Tailwind utility | `w-full`, `max-w-md`, `h-10` |
| Typography | Tailwind utility | `text-sm`, `font-bold`, `tracking-tight` |
| Responsive | Tailwind breakpoint | `md:flex`, `lg:grid-cols-3` |
| Dark mode colors | Automatic (CSS variables) | Same classes, no changes needed |
| Dark mode non-color | `dark:` prefix | `dark:shadow-none`, `dark:opacity-100` |
| Border radius | `--radius` variable | `rounded-lg` (maps to `--radius-lg`) |
| Custom class on shadcn | `class` prop + `cn()` | `<Button class="w-full">` |
| Custom component variant | Create CVA definition | `cva('base', { variants: { ... } })` |
| Merge classes safely | `cn()` utility | `cn('px-4', props.class)` |
| Chart colors | Chart CSS variables | `var(--chart-1)` through `var(--chart-5)` |
| Sidebar colors | Sidebar CSS variables | `bg-sidebar`, `text-sidebar-foreground` |
| Color with opacity | Tailwind opacity modifier | `bg-primary/10`, `text-foreground/80` |

### Correct vs Incorrect Patterns

```vue
<!-- CORRECT: semantic colors adapt to themes automatically -->
<Card class="w-full max-w-md">
  <CardHeader>
    <CardTitle class="text-foreground">Title</CardTitle>
    <CardDescription class="text-muted-foreground">Description</CardDescription>
  </CardHeader>
  <CardContent class="space-y-4">
    <Input class="border-input" placeholder="Enter value" />
    <Button>Save</Button>
    <Button variant="outline">Cancel</Button>
  </CardContent>
</Card>

<!-- INCORRECT: hardcoded colors break theming and dark mode -->
<Card style="background: #fff; color: #333;">
  <CardHeader>
    <CardTitle style="color: blue;">Title</CardTitle>
    <CardDescription class="text-gray-500">Description</CardDescription>
  </CardHeader>
  <CardContent>
    <Input class="border-gray-300" placeholder="Enter value" />
    <button class="bg-blue-600 text-white rounded px-4 py-2">Save</button>
    <button class="bg-gray-200 text-gray-700 rounded px-4 py-2">Cancel</button>
  </CardContent>
</Card>
```

### Styling Priority Hierarchy

1. **shadcn-vue component props** (variant, size) -- primary choice
2. **CSS variable semantic classes** (bg-primary, text-foreground) -- for colors
3. **Tailwind utility classes** (flex, gap-4, p-4) -- for layout, spacing, sizing
4. **cn() class overrides** via `class` prop -- for customizing shadcn components
5. **Custom scoped CSS** -- emergency cases only, follow BEM
