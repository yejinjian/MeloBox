---
title: "Carousel"
description: "Carousel component built with Embla Carousel for Vue. Supports horizontal/vertical orientation, autoplay, loop, and custom controls."
tags: [carousel, embla, slider, swipe, autoplay]
---

# Carousel

A carousel with motion and swipe support, built using [Embla Carousel](https://www.embla-carousel.com/).

**Install:**

```bash
npx shadcn-vue@latest add carousel
npm install embla-carousel-vue
```

## Sub-components

| Component | Description |
|---|---|
| `Carousel` | Root container, provides carousel context |
| `CarouselContent` | Scrollable container for slides |
| `CarouselItem` | Individual slide |
| `CarouselPrevious` | Previous slide button |
| `CarouselNext` | Next slide button |

## Carousel Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `opts` | `EmblaOptionsType` | `{}` | Embla Carousel options |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Scroll direction |
| `plugins` | `EmblaPluginType[]` | `[]` | Embla plugins (autoplay, etc.) |

### Key Embla Options (via `opts`)

| Option | Type | Default | Description |
|---|---|---|---|
| `loop` | `boolean` | `false` | Enable infinite loop |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Slide alignment |
| `slidesToScroll` | `number \| 'auto'` | `1` | Slides to scroll per step |
| `dragFree` | `boolean` | `false` | Free-form dragging |
| `containScroll` | `'trimSnaps' \| 'keepSnaps' \| ''` | `''` | Constrain scroll to container |

**Import:**

```ts
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
```

## Example 1 — Basic Carousel

```vue
<script setup lang="ts">
import {
  Carousel, CarouselContent, CarouselItem,
  CarouselNext, CarouselPrevious,
} from '@/components/ui/carousel'
import { Card, CardContent } from '@/components/ui/card'
</script>

<template>
  <Carousel class="w-full max-w-xs">
    <CarouselContent>
      <CarouselItem v-for="i in 5" :key="i">
        <div class="p-1">
          <Card>
            <CardContent class="flex aspect-square items-center justify-center p-6">
              <span class="text-4xl font-semibold">{{ i }}</span>
            </CardContent>
          </Card>
        </div>
      </CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
</template>
```

## Example 2 — Multiple Items Per View

```vue
<template>
  <Carousel class="w-full max-w-sm" :opts="{ align: 'start' }">
    <CarouselContent class="-ml-1">
      <CarouselItem v-for="i in 10" :key="i" class="pl-1 basis-1/3">
        <Card>
          <CardContent class="flex aspect-square items-center justify-center p-6">
            <span class="text-2xl font-semibold">{{ i }}</span>
          </CardContent>
        </Card>
      </CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
</template>
```

Use `basis-1/3` (or `basis-1/2`, `basis-1/4`) on `CarouselItem` to control visible slides.

## Example 3 — Vertical Orientation

```vue
<template>
  <Carousel orientation="vertical" class="w-full max-w-xs" :opts="{ align: 'start' }">
    <CarouselContent class="-mt-1 h-[200px]">
      <CarouselItem v-for="i in 5" :key="i" class="pt-1 basis-1/3">
        <Card>
          <CardContent class="flex items-center justify-center p-6">
            <span class="text-3xl font-semibold">{{ i }}</span>
          </CardContent>
        </Card>
      </CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
</template>
```

## Example 4 — With Autoplay Plugin

```vue
<script setup lang="ts">
import {
  Carousel, CarouselContent, CarouselItem,
  CarouselNext, CarouselPrevious,
} from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'

const plugins = [
  Autoplay({ delay: 2000, stopOnInteraction: true }),
]
</script>

<template>
  <Carousel :plugins="plugins" class="w-full max-w-xs">
    <CarouselContent>
      <CarouselItem v-for="i in 5" :key="i">
        <Card>
          <CardContent class="flex aspect-square items-center justify-center p-6">
            <span class="text-4xl font-semibold">{{ i }}</span>
          </CardContent>
        </Card>
      </CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
</template>
```

Install autoplay plugin: `npm install embla-carousel-autoplay`

## Accessing the Embla API

```vue
<script setup lang="ts">
import { watchOnce } from '@vueuse/core'
import { Carousel, type CarouselApi } from '@/components/ui/carousel'
import { ref } from 'vue'

const api = ref<CarouselApi>()
const current = ref(0)
const count = ref(0)

function setApi(val: CarouselApi) {
  api.value = val
}

watchOnce(api, (api) => {
  if (!api) return
  count.value = api.scrollSnapList().length
  current.value = api.selectedScrollSnap() + 1
  api.on('select', () => {
    current.value = api.selectedScrollSnap() + 1
  })
})
</script>

<template>
  <Carousel @init-api="setApi">
    <!-- ... -->
  </Carousel>
  <div class="text-center text-sm text-muted-foreground">
    Slide {{ current }} of {{ count }}
  </div>
</template>
```
