---
title: "Chart"
description: "Chart components built with Unovis for Vue. Area, Bar, Donut, and Line chart types with customizable colors, tooltips, legends, and responsive sizing."
tags: [chart, area-chart, bar-chart, donut-chart, line-chart, unovis, visualization, data]
---

# Chart

Beautiful charts built using [Unovis](https://unovis.dev/) — a modular data visualization framework. shadcn-vue provides pre-configured chart components with theme-aware colors using CSS variables (`--chart-1` through `--chart-5`).

## Required Dependencies

```bash
npx shadcn-vue@latest add chart
npm install @unovis/vue @unovis/ts
```

## Available Chart Types

| Chart Type | Component | Best For |
|---|---|---|
| Area Chart | `AreaChart` | Trends over time, volume |
| Bar Chart | `BarChart` | Comparing quantities across categories |
| Donut Chart | `DonutChart` | Proportions within a whole |
| Line Chart | `LineChart` | Trends, relationships over continuous axis |

## Chart Props (Shared)

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `Record<string, any>[]` | required | Array of data points |
| `categories` | `string[]` | required | Data keys to plot (series names) |
| `index` | `string` | required | Key used for x-axis / category labels |
| `colors` | `string[]` | chart CSS vars | Array of color strings or CSS variable names |
| `yFormatter` | `(value: number) => string` | — | Format y-axis values |
| `showTooltip` | `boolean` | `true` | Show tooltip on hover |
| `showLegend` | `boolean` | `true` | Show chart legend |
| `showGridLine` | `boolean` | `true` | Show grid lines |
| `showXAxis` | `boolean` | `true` | Show x-axis |
| `showYAxis` | `boolean` | `true` | Show y-axis |

## Theme Colors

Charts use CSS variables defined in your theme. See `references/theming-and-styling.md` for the full color table.

```css
--chart-1: oklch(0.646 0.222 41.116);  /* Series 1 */
--chart-2: oklch(0.6 0.118 184.704);    /* Series 2 */
--chart-3: oklch(0.398 0.07 227.392);   /* Series 3 */
--chart-4: oklch(0.828 0.189 84.429);   /* Series 4 */
--chart-5: oklch(0.769 0.188 70.08);    /* Series 5 */
```

## Example 1 — Area Chart

```vue
<script setup lang="ts">
import { AreaChart } from '@/components/ui/chart-area'

const data = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 73, mobile: 190 },
  { month: 'May', desktop: 209, mobile: 130 },
  { month: 'Jun', desktop: 214, mobile: 140 },
]
</script>

<template>
  <AreaChart
    :data="data"
    index="month"
    :categories="['desktop', 'mobile']"
    :y-formatter="(v) => `${v} visits`"
  />
</template>
```

## Example 2 — Bar Chart

```vue
<script setup lang="ts">
import { BarChart } from '@/components/ui/chart-bar'

const data = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 73, mobile: 190 },
  { month: 'May', desktop: 209, mobile: 130 },
  { month: 'Jun', desktop: 214, mobile: 140 },
]
</script>

<template>
  <BarChart
    :data="data"
    index="month"
    :categories="['desktop', 'mobile']"
  />
</template>
```

## Example 3 — Donut Chart

```vue
<script setup lang="ts">
import { DonutChart } from '@/components/ui/chart-donut'

const data = [
  { browser: 'Chrome', visitors: 275 },
  { browser: 'Safari', visitors: 200 },
  { browser: 'Firefox', visitors: 187 },
  { browser: 'Edge', visitors: 173 },
  { browser: 'Other', visitors: 90 },
]
</script>

<template>
  <DonutChart
    :data="data"
    index="browser"
    :categories="['visitors']"
  />
</template>
```

## Example 4 — Line Chart

```vue
<script setup lang="ts">
import { LineChart } from '@/components/ui/chart-line'

const data = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 73, mobile: 190 },
  { month: 'May', desktop: 209, mobile: 130 },
  { month: 'Jun', desktop: 214, mobile: 140 },
]
</script>

<template>
  <LineChart
    :data="data"
    index="month"
    :categories="['desktop', 'mobile']"
  />
</template>
```

## Custom Colors

```vue
<template>
  <BarChart
    :data="data"
    index="month"
    :categories="['desktop', 'mobile']"
    :colors="['#2563eb', '#e11d48']"
  />
</template>
```

## Performance Note

Chart components are heavy due to the Unovis dependency. Always lazy load charts:

```vue
<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { Skeleton } from '@/components/ui/skeleton'

const AreaChart = defineAsyncComponent({
  loader: () => import('@/components/ui/chart-area').then(m => ({ default: m.AreaChart })),
  loadingComponent: Skeleton,
  delay: 200,
})
</script>
```
