---
name: guide-motion
description: >-
  Motion for Vue (motion-v) 约定与写法：状态驱动入场/离场、variants 编排、keyframes；
  与 Tailwind 装饰动画分工。用于动画、motion、motion-v、AnimatePresence、variants、
  stagger、入场离场、列表编排，或在 apps/desktop 新增非 Tailwind 装饰性动画时主动启用。
metadata:
  library: motion-v
  library_version: "2.4.2"
  docs: "https://motion.dev/docs/vue-animation"
---

# Motion for Vue（motion-v）

动手在 `apps/desktop` 写**状态驱动**动画前：**必须先读本 SKILL**。需要可复制示例时再读 [`references/patterns.md`](references/patterns.md)。API 细节以 [Motion Vue 动画文档](https://motion.dev/docs/vue-animation) 为准，不要镜像整库。

手势全套（drag / focus / inView 等）与 `useAnimate`：**本 skill 不展开**，需要时直接查官方文档。

## 包与导入

- 包：`motion-v`（已接入 `@cocoTrack/desktop`）
- 常用：`import { motion, AnimatePresence, stagger } from "motion-v"`
- 缺依赖时在 `apps/desktop`：`pnpm --filter @cocoTrack/desktop add motion-v`

## 与 Tailwind 分工（强制）

| 场景 | 用 |
| --- | --- |
| 入场 / 离场、按状态切换目标、列表 stagger、需要 `transition` / `variants` | **motion-v** |
| 纯装饰循环（`animate-pulse` / `spin` 等）、一次性 CSS 工具类 | **Tailwind** |

不要用 Motion 重做已有的装饰性 Tailwind 循环；也不要用 Tailwind 硬凑状态编排（尤其 DOM 卸载离场）。

## 管辖

| 范围 | 本 skill |
| --- | --- |
| `apps/desktop` 中状态驱动、编排类动画 | **管** |
| 装饰性 Tailwind 动画类 | **不管**（保持现有写法） |
| 非 Vue 客户端、纯 CSS 实验 | **不管** |

## 动手前

1. 判定：状态驱动 → Motion；装饰循环 → Tailwind（停，不必读 patterns）
2. 读本 SKILL 的必做 / 禁止
3. 需要写法样本 → 读 `references/patterns.md`
4. 超出覆盖范围（完整手势、`useAnimate`、layout 共享元素等）→ 查官方文档，勿臆造 API

## 覆盖范围

**写进 skill / patterns：**

- `motion.*` + `initial` / `animate` / `transition`
- `AnimatePresence` + `exit`（子节点须稳定 `key`）
- 轻手势：`whileHover` / `whilePress`
- `variants` 传播、`when` / `delayChildren` / `stagger`
- `animate` 关键帧与 `times`

**只链文档：** drag / focus / inView、`useAnimate`、layout / `layoutId`、MotionValue 进阶

## 必做

- 动画目标写在 `motion` 组件的 prop 上（`:animate` / `:initial` / `:exit` / `:variants`）
- 离场动画：用 `AnimatePresence` 包裹；每个直接子节点有唯一 `key`
- 列表编排：父级 variants 驱动子级同名 variants；错峰用 `stagger`（从 `motion-v` 导入）
- 独立变换优先用 `x` / `y` / `scale` / `rotate`，不要手写整串 `transform`（除非明确要硬件加速整串）
- 尊重 `prefers-reduced-motion`：装饰循环已用 `motion-safe:` 时保持；Motion 侧避免强制无限大动作干扰阅读

## 禁止

- 为装饰 pulse/spin 引入 `motion` 组件
- 无 `AnimatePresence` 却期望 `v-if` 卸载时播 `exit`
- `AnimatePresence` 子节点缺 `key` 或 key 不稳定
- 用 Vue 状态逐帧驱动动画数值（应用 Motion 声明式目标或官方 MotionValue 路径）
- 把 React / Framer 示例原样粘进 Vue（prop 绑定用 Vue 的 `:` / 字符串 variant 名）

## 交付前自检

- [ ] 选型符合「状态 → Motion / 装饰 → Tailwind」
- [ ] 离场路径有 `AnimatePresence` + 稳定 `key`
- [ ] 编排用 variants / stagger，而非手写一串 `setTimeout`
- [ ] 未引入本 skill 未覆盖的 API 臆造写法
- [ ] 需要样本时已对照 `references/patterns.md`

## 延伸阅读

- 模式示例：[`references/patterns.md`](references/patterns.md)
- 官方：[Vue animations](https://motion.dev/docs/vue-animation) · [AnimatePresence](https://motion.dev/docs/vue-animate-presence) · [Transitions](https://motion.dev/docs/vue-transitions)
