---
title: "PinInput"
description: "Code/PIN entry component (InputOTP) with individual character slots for verification codes."
tags: [pin, otp, InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator, verification, code, componentField, v-model]
---

# PinInput (Input OTP)

Code/PIN entry component with individual character slots. In shadcn-vue this is the `InputOTP` component.

## Sub-components

| Component | Description |
|---|---|
| `InputOTP` | Root container, manages OTP value |
| `InputOTPGroup` | Groups adjacent slots together |
| `InputOTPSlot` | Individual character slot |
| `InputOTPSeparator` | Visual separator between groups (e.g., dash) |

## InputOTP Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` | `string` | -- | Controlled value |
| `defaultValue` | `string` | -- | Initial value (uncontrolled) |
| `maxlength` | `number` | required | Total number of characters |
| `disabled` | `boolean` | `false` | Disables the input |
| `pattern` | `string` | -- | Regex pattern for allowed characters |
| `inputMode` | `'numeric' \| 'text'` | `'numeric'` | Virtual keyboard type |

## InputOTPSlot Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `index` | `number` | required | Zero-based slot position |

**Emits:** `update:modelValue` -> `string`, `complete` -> `string` (fired when all slots filled)

**Import:**
```ts
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp'
```

**Standalone usage:**
```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot,
} from '@/components/ui/input-otp'

const otp = ref('')
</script>

<template>
  <InputOTP v-model="otp" :maxlength="6" @complete="handleVerify">
    <InputOTPGroup>
      <InputOTPSlot :index="0" />
      <InputOTPSlot :index="1" />
      <InputOTPSlot :index="2" />
    </InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup>
      <InputOTPSlot :index="3" />
      <InputOTPSlot :index="4" />
      <InputOTPSlot :index="5" />
    </InputOTPGroup>
  </InputOTP>
</template>
```

**4-digit numeric PIN:**
```vue
<InputOTP v-model="pin" :maxlength="4">
  <InputOTPGroup>
    <InputOTPSlot :index="0" />
    <InputOTPSlot :index="1" />
    <InputOTPSlot :index="2" />
    <InputOTPSlot :index="3" />
  </InputOTPGroup>
</InputOTP>
```

**In form context:**
```vue
<FormField v-slot="{ componentField }" name="verificationCode">
  <FormItem>
    <FormLabel>Verification Code</FormLabel>
    <FormControl>
      <InputOTP :maxlength="6" v-bind="componentField">
        <InputOTPGroup>
          <InputOTPSlot :index="0" />
          <InputOTPSlot :index="1" />
          <InputOTPSlot :index="2" />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot :index="3" />
          <InputOTPSlot :index="4" />
          <InputOTPSlot :index="5" />
        </InputOTPGroup>
      </InputOTP>
    </FormControl>
    <FormDescription>Enter the 6-digit code sent to your email.</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```
