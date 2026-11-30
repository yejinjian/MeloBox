---
title: "Stepper"
description: "Multi-step process indicator with step titles, descriptions, and navigation. Supports horizontal/vertical orientation, linear progression, and custom content per step."
tags: [stepper, steps, wizard, multi-step, progress]
---

# Stepper

A structured way to display multi-step processes with indicators, titles, and descriptions for each step.

**Install:**

```bash
npx shadcn-vue@latest add stepper
```

## Sub-components

| Component | Description |
|---|---|
| `Stepper` | Root container, manages step state |
| `StepperItem` | Individual step wrapper |
| `StepperTrigger` | Clickable step indicator |
| `StepperTitle` | Step title text |
| `StepperDescription` | Step description text |
| `StepperContent` | Content displayed for the active step |
| `StepperSeparator` | Visual connector between steps |

## Stepper Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `model-value` | `number` | — | Controlled active step (1-based) |
| `default-value` | `number` | `1` | Default active step |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction |
| `linear` | `boolean` | `false` | When true, steps must be completed in order |

## StepperItem Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `step` | `number` | required | Step number (1-based) |
| `completed` | `boolean` | — | Mark step as completed |
| `disabled` | `boolean` | `false` | Disable this step |

### Events

| Event | Payload | Description |
|---|---|---|
| `update:model-value` | `number` | Emitted when active step changes |

**Import:**

```ts
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
```

## Example 1 — Basic Horizontal Stepper

```vue
<script setup lang="ts">
import {
  Stepper, StepperContent, StepperDescription,
  StepperItem, StepperSeparator, StepperTitle, StepperTrigger,
} from '@/components/ui/stepper'
import { Button } from '@/components/ui/button'
import { ref } from 'vue'

const currentStep = ref(1)

const steps = [
  { title: 'Account', description: 'Create your account' },
  { title: 'Profile', description: 'Set up your profile' },
  { title: 'Complete', description: 'Review and confirm' },
]
</script>

<template>
  <Stepper v-model="currentStep">
    <StepperItem v-for="(step, index) in steps" :key="index" :step="index + 1">
      <StepperTrigger>
        <StepperTitle>{{ step.title }}</StepperTitle>
        <StepperDescription>{{ step.description }}</StepperDescription>
      </StepperTrigger>
      <StepperSeparator v-if="index < steps.length - 1" />
    </StepperItem>
  </Stepper>

  <div class="mt-6">
    <div v-if="currentStep === 1">
      <p>Step 1: Account creation form here</p>
    </div>
    <div v-if="currentStep === 2">
      <p>Step 2: Profile setup form here</p>
    </div>
    <div v-if="currentStep === 3">
      <p>Step 3: Review and confirm</p>
    </div>
  </div>

  <div class="mt-4 flex gap-2">
    <Button variant="outline" :disabled="currentStep <= 1" @click="currentStep--">
      Previous
    </Button>
    <Button :disabled="currentStep >= steps.length" @click="currentStep++">
      Next
    </Button>
  </div>
</template>
```

## Example 2 — Vertical Stepper

```vue
<template>
  <Stepper v-model="currentStep" orientation="vertical" class="gap-4">
    <StepperItem v-for="(step, index) in steps" :key="index" :step="index + 1">
      <StepperTrigger>
        <StepperTitle>{{ step.title }}</StepperTitle>
        <StepperDescription>{{ step.description }}</StepperDescription>
      </StepperTrigger>
      <StepperContent>
        <div class="p-4 border rounded-md">
          <p>Content for step {{ index + 1 }}</p>
        </div>
      </StepperContent>
      <StepperSeparator v-if="index < steps.length - 1" />
    </StepperItem>
  </Stepper>
</template>
```

## Example 3 — Linear Stepper (Sequential)

```vue
<template>
  <Stepper v-model="currentStep" linear>
    <StepperItem
      v-for="(step, index) in steps"
      :key="index"
      :step="index + 1"
      :completed="index + 1 < currentStep"
    >
      <StepperTrigger>
        <StepperTitle>{{ step.title }}</StepperTitle>
      </StepperTrigger>
      <StepperSeparator v-if="index < steps.length - 1" />
    </StepperItem>
  </Stepper>
</template>
```

When `linear` is set, users can only navigate to the next step if the current step is completed — they cannot skip ahead.

---
