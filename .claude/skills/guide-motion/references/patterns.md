# Motion for Vue — 模式示例

通用片段，贴近 [Motion Vue 文档](https://motion.dev/docs/vue-animation)。实现前先读父级 `SKILL.md` 的分工与禁止项。

## 入场：initial / animate / transition

```vue
<script setup>
import { motion } from "motion-v"
</script>

<template>
  <motion.li
    :initial="{ opacity: 0, scale: 0.95 }"
    :animate="{ opacity: 1, scale: 1 }"
    :transition="{ duration: 0.25, ease: 'easeOut' }"
  />
</template>
```

跳过入场动画（直接落到 `animate`）：`:initial="false"`。

状态变化时改 `animate` 目标即可自动过渡：

```vue
<motion.div :animate="{ opacity: isReady ? 1 : 0.4 }" />
```

## 轻手势：whileHover / whilePress

```vue
<motion.button
  :whileHover="{ scale: 1.05 }"
  :whilePress="{ scale: 0.97 }"
  :transition="{ type: 'spring', stiffness: 400, damping: 24 }"
>
  确认
</motion.button>
```

## 离场：AnimatePresence + exit

直接子节点必须有稳定 `key`。

```vue
<script setup>
import { ref } from "vue"
import { motion, AnimatePresence } from "motion-v"

const open = ref(true)
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="open"
      key="panel"
      :initial="{ opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :exit="{ opacity: 0, y: 8 }"
    />
  </AnimatePresence>
</template>
```

列表项增删同样包在 `AnimatePresence` 内，并对每项使用业务 id 作 `key`。

## Variants 传播

同名 variant 会沿 `motion` 树向下传播：

```vue
<script setup>
import { motion } from "motion-v"

const list = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const item = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
}
</script>

<template>
  <motion.ul initial="hidden" animate="visible" :variants="list">
    <motion.li :variants="item" />
    <motion.li :variants="item" />
    <motion.li :variants="item" />
  </motion.ul>
</template>
```

## 编排：when / delayChildren / stagger

```vue
<script setup>
import { motion, stagger } from "motion-v"

const list = {
  hidden: {
    opacity: 0,
    transition: { when: "afterChildren" },
  },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      delayChildren: stagger(0.08),
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
}
</script>

<template>
  <motion.ul initial="hidden" animate="visible" :variants="list">
    <motion.li v-for="id in ids" :key="id" :variants="item" />
  </motion.ul>
</template>
```

动态 variant（按 `custom` 解析）：

```vue
<script setup>
const item = {
  hidden: { opacity: 0 },
  visible: (i) => ({
    opacity: 1,
    transition: { delay: i * 0.05 },
  }),
}
</script>

<template>
  <motion.li
    v-for="(row, index) in rows"
    :key="row.id"
    :custom="index"
    :variants="item"
  />
</template>
```

## Keyframes

```vue
<!-- 依次经过各关键帧 -->
<motion.div :animate="{ x: [0, 100, 0] }" />

<!-- null = 从当前值起步，打断时更自然 -->
<motion.div :animate="{ x: [null, 100, 0] }" />
```

用 `times`（0–1）控制关键帧落点：

```vue
<motion.div
  :animate="{
    scale: [1, 1.08, 1],
    transition: { duration: 0.6, times: [0, 0.35, 1] },
  }"
/>
```

## 超出本文件时

- 手势全套、`useAnimate`、layout / `layoutId`、MotionValue：见 [vue-animation](https://motion.dev/docs/vue-animation) 及相关子页
- 装饰循环：用 Tailwind（如 `motion-safe:animate-pulse`），不要改写成 Motion
