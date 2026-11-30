---
title: "Progress"
description: "Horizontal progress bar with model-value 0-100, custom max, getValueLabel, and indeterminate state support"
tags: [progress, bar, loading, value, accessibility]
---

## Progress

A horizontal progress bar. Built on Reka UI's Progress primitive with accessible ARIA attributes.

**Import:** `import { Progress } from '@/components/ui/progress'`

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `model-value` | `number \| null` | — | Current progress value. `null` renders an indeterminate state. |
| `max` | `number` | `100` | Maximum value (progress bar fills at `model-value === max`) |
| `get-value-label` | `(value: number, max: number) => string` | `` `${Math.round((value / max) * 100)}%` `` | Custom accessible label function for assistive technology |
| `class` | `string` | — | Additional CSS classes on the root element |
| `as` | `string \| Component` | `'div'` | HTML element to render as |
| `as-child` | `boolean` | `false` | Merge props onto child element |

### Data attributes (for custom styling)

| Attribute | Values | Description |
|---|---|---|
| `data-state` | `'complete' \| 'loading' \| 'indeterminate'` | Current state of the progress bar |
| `data-value` | number | Current value |
| `data-max` | number | Maximum value |

### Example — basic progress:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Progress } from '@/components/ui/progress'

const progress = ref(33)
</script>

<template>
  <Progress :model-value="progress" />
</template>
```

### Example — custom max and label:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Progress } from '@/components/ui/progress'

const steps = ref(3)
const totalSteps = 5
</script>

<template>
  <div class="space-y-2">
    <Progress
      :model-value="steps"
      :max="totalSteps"
      :get-value-label="(value, max) => `Step ${value} of ${max}`"
    />
    <p class="text-sm text-muted-foreground">Step {{ steps }} of {{ totalSteps }}</p>
  </div>
</template>
```

### Example — animated progress on mount:

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Progress } from '@/components/ui/progress'

const progress = ref(0)

onMounted(() => {
  const timer = setTimeout(() => {
    progress.value = 66
  }, 500)
  return () => clearTimeout(timer)
})
</script>

<template>
  <Progress :model-value="progress" class="w-[60%]" />
</template>
```
