---
title: "Forms Setup"
description: "Cross-cutting forms guide covering validation pipeline, data binding rules, form container components, field composition patterns, complete examples, and zod schema patterns."
tags: [form, validation, zod, vee-validate, toTypedSchema, FormField, FormControl, FormLabel, FormMessage, FormDescription, useForm, componentField]
---

# Forms Setup

## Form Validation Pipeline

All forms follow a strict pipeline: **zod schema -> toTypedSchema -> useForm -> FormField -> componentField**.

```
1. Define schema        ->  z.object({ field: z.string().min(2) })
2. Convert schema       ->  toTypedSchema(schema)
3. Create form          ->  useForm({ validationSchema })
4. Bind fields          ->  <FormField v-slot="{ componentField }" name="field">
5. Connect input        ->  <Input v-bind="componentField" />
```

**Required dependencies:**

```bash
npm install vee-validate @vee-validate/zod zod
```

---

## Data Binding Rules

**CRITICAL:** Inside `<FormField>`, NEVER use `v-model`. Always use `v-bind="componentField"`.

| Context | Binding Method | Example |
|---|---|---|
| Inside `<FormField>` (form-managed) | `v-bind="componentField"` | `<Input v-bind="componentField" />` |
| Standalone (no form validation) | `v-model` | `<Input v-model="username" />` |
| Checkbox inside `<FormField>` | `v-bind="componentField"` | `<Checkbox v-bind="componentField" />` |
| Switch inside `<FormField>` | `v-bind="componentField"` | `<Switch v-bind="componentField" />` |
| Select inside `<FormField>` | `v-bind="componentField"` | `<Select v-bind="componentField">` |
| RadioGroup inside `<FormField>` | `v-bind="componentField"` | `<RadioGroup v-bind="componentField">` |
| Slider inside `<FormField>` | `v-bind="componentField"` | `<Slider v-bind="componentField" />` |

**Correct:**
```vue
<FormField v-slot="{ componentField }" name="username">
  <FormItem>
    <FormControl>
      <Input v-bind="componentField" />
    </FormControl>
  </FormItem>
</FormField>
```

**Incorrect:**
```vue
<!-- WRONG: v-model inside FormField -->
<FormField v-slot="{ componentField }" name="username">
  <FormItem>
    <FormControl>
      <Input v-model="username" />
    </FormControl>
  </FormItem>
</FormField>

<!-- WRONG: v-bind without componentField -->
<FormField v-slot="{ componentField }" name="username">
  <FormItem>
    <FormControl>
      <Input :value="username" />
    </FormControl>
  </FormItem>
</FormField>
```

---

## Form (Container)

The `<form>` element wraps all FormField components. It uses the native HTML `<form>` tag with `@submit` bound to the `handleSubmit` callback.

| Concept | Description |
|---|---|
| `useForm()` | Composable from `vee-validate` that manages form state |
| `validationSchema` | Typed schema from `toTypedSchema(zodSchema)` |
| `handleSubmit(cb)` | Returns a submit handler that validates before calling `cb` |
| `isSubmitting` | Ref<boolean> - true while submit handler is running |
| `errors` | Reactive object of field errors `{ [fieldName]: string }` |
| `values` | Reactive object of current form values |
| `resetForm()` | Resets form to initial values and clears errors |
| `setFieldValue(name, value)` | Programmatically set a field value |
| `setFieldError(name, message)` | Programmatically set a field error |
| `initialValues` | Option to set default values: `useForm({ initialValues: { ... } })` |

**Import:**
```ts
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
```

**Basic setup:**
```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'

const formSchema = toTypedSchema(z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
}))

const { handleSubmit, isSubmitting, resetForm } = useForm({
  validationSchema: formSchema,
  initialValues: {
    username: '',
    email: '',
  },
})

const onSubmit = handleSubmit((values) => {
  // values is typed: { username: string; email: string }
  console.log('Form submitted!', values)
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-6">
    <!-- FormField components here -->
    <Button type="submit" :disabled="isSubmitting">Submit</Button>
  </form>
</template>
```

---

## FormField

Connects a form field to vee-validate. Provides `componentField` via scoped slot for binding to input components.

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | required | Field name matching the zod schema key |
| `v-slot` | `{ componentField, value, errorMessage, ... }` | -- | Scoped slot exposing field state |

**Scoped slot properties:**

| Property | Type | Description |
|---|---|---|
| `componentField` | `object` | Spread onto input: `{ modelValue, onUpdate:modelValue, onBlur, name }` |
| `value` | `any` | Current field value |
| `errorMessage` | `string \| undefined` | Current validation error |
| `setValue(val)` | `function` | Programmatically set field value |
| `resetField()` | `function` | Reset to initial value |

**Import:**
```ts
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
```

---

## FormItem

Wrapper that groups label, control, description, and message. Provides context for accessibility linking.

```vue
<FormItem>
  <FormLabel>...</FormLabel>
  <FormControl>...</FormControl>
  <FormDescription>...</FormDescription>
  <FormMessage />
</FormItem>
```

No props beyond standard HTML attributes and `class`.

---

## FormLabel

Renders a `<label>` element automatically linked to the form control via `FormItem` context.

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | `''` | Additional CSS classes |

Automatically shows error styling (red text) when the field has a validation error.

---

## FormControl

Wrapper that provides the correct `id` and `aria-describedby` attributes to the child input component.

Must contain exactly one input component child.

---

## FormDescription

Renders a `<p>` element with muted styling, linked to the input via `aria-describedby`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | `''` | Additional CSS classes |

```vue
<FormDescription>This is your public display name.</FormDescription>
```

---

## FormMessage

Renders the validation error message for the field. Shows nothing when valid.

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | `''` | Additional CSS classes |

```vue
<FormMessage />
```

Automatically displays the error string from vee-validate / zod.

---

## Form Field Composition Pattern

Every form field follows this exact nesting structure:

```vue
<FormField v-slot="{ componentField }" name="fieldName">
  <FormItem>
    <FormLabel>Label Text</FormLabel>
    <FormControl>
      <!-- ANY input component with v-bind="componentField" -->
    </FormControl>
    <FormDescription>Helper text</FormDescription>
    <FormMessage />
  </FormItem>
</FormField>
```

**Correct nesting order:**
1. `FormField` (outermost, provides field context)
2. `FormItem` (groups everything, provides id context)
3. `FormLabel` (optional, linked to control)
4. `FormControl` (wraps input, sets aria attributes)
5. `FormDescription` (optional helper text)
6. `FormMessage` (shows validation error)

**Incorrect:**
```vue
<!-- WRONG: Missing FormItem wrapper -->
<FormField v-slot="{ componentField }" name="email">
  <FormLabel>Email</FormLabel>
  <Input v-bind="componentField" />
  <FormMessage />
</FormField>

<!-- WRONG: Missing FormControl wrapper -->
<FormField v-slot="{ componentField }" name="email">
  <FormItem>
    <FormLabel>Email</FormLabel>
    <Input v-bind="componentField" />
    <FormMessage />
  </FormItem>
</FormField>

<!-- WRONG: FormMessage outside FormItem -->
<FormField v-slot="{ componentField }" name="email">
  <FormItem>
    <FormControl>
      <Input v-bind="componentField" />
    </FormControl>
  </FormItem>
  <FormMessage />
</FormField>
```

---

## Complete Form Examples

### Profile Settings Form

```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  FormControl, FormDescription, FormField,
  FormItem, FormLabel, FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from '@/components/ui/toast'

const formSchema = toTypedSchema(z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').max(30),
  email: z.string().email('Please enter a valid email'),
  bio: z.string().max(160, 'Bio must not exceed 160 characters').optional(),
  language: z.string({ required_error: 'Please select a language' }),
  marketingEmails: z.boolean().default(false),
}))

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: formSchema,
  initialValues: {
    username: '',
    email: '',
    bio: '',
    language: '',
    marketingEmails: false,
  },
})

const onSubmit = handleSubmit(async (values) => {
  await saveProfile(values)
  toast({ title: 'Profile updated', description: 'Your settings have been saved.' })
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-8">
    <FormField v-slot="{ componentField }" name="username">
      <FormItem>
        <FormLabel>Username</FormLabel>
        <FormControl>
          <Input placeholder="johndoe" v-bind="componentField" />
        </FormControl>
        <FormDescription>This is your public display name.</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input type="email" placeholder="john@example.com" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="bio">
      <FormItem>
        <FormLabel>Bio</FormLabel>
        <FormControl>
          <Textarea
            placeholder="Tell us about yourself"
            class="resize-none"
            v-bind="componentField"
          />
        </FormControl>
        <FormDescription>Brief description for your profile. Max 160 characters.</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="language">
      <FormItem>
        <FormLabel>Language</FormLabel>
        <Select v-bind="componentField">
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Select a language" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="fr">French</SelectItem>
            <SelectItem value="de">German</SelectItem>
            <SelectItem value="ja">Japanese</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ value, handleChange }" name="marketingEmails" type="checkbox">
      <FormItem class="flex flex-row items-center justify-between rounded-lg border p-4">
        <div class="space-y-0.5">
          <FormLabel class="text-base">Marketing Emails</FormLabel>
          <FormDescription>Receive emails about new features and updates.</FormDescription>
        </div>
        <FormControl>
          <Switch :checked="value" @update:checked="handleChange" />
        </FormControl>
      </FormItem>
    </FormField>

    <Button type="submit" :disabled="isSubmitting">
      {{ isSubmitting ? 'Saving...' : 'Save changes' }}
    </Button>
  </form>
</template>
```

### Registration Form with All Input Types

```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  FormControl, FormDescription, FormField,
  FormItem, FormLabel, FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import {
  NumberField, NumberFieldContent, NumberFieldDecrement,
  NumberFieldIncrement, NumberFieldInput,
} from '@/components/ui/number-field'

const formSchema = toTypedSchema(z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.number().min(18, 'Must be 18 or older').max(120),
  experience: z.array(z.number()).default([5]),
  plan: z.enum(['free', 'pro', 'enterprise'], {
    required_error: 'Please select a plan',
  }),
  acceptTerms: z.boolean().refine(v => v === true, 'You must accept the terms'),
}))

const { handleSubmit } = useForm({
  validationSchema: formSchema,
  initialValues: {
    name: '',
    age: 18,
    experience: [5],
    plan: undefined,
    acceptTerms: false,
  },
})

const onSubmit = handleSubmit((values) => {
  console.log(values)
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-8">
    <FormField v-slot="{ componentField }" name="name">
      <FormItem>
        <FormLabel>Full Name</FormLabel>
        <FormControl>
          <Input placeholder="Jane Doe" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="age">
      <FormItem>
        <FormLabel>Age</FormLabel>
        <FormControl>
          <NumberField :min="0" :max="120" v-bind="componentField">
            <NumberFieldContent>
              <NumberFieldDecrement />
              <NumberFieldInput />
              <NumberFieldIncrement />
            </NumberFieldContent>
          </NumberField>
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="experience">
      <FormItem>
        <FormLabel>Years of Experience: {{ componentField.modelValue?.[0] ?? 0 }}</FormLabel>
        <FormControl>
          <Slider :min="0" :max="30" :step="1" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="plan">
      <FormItem class="space-y-3">
        <FormLabel>Plan</FormLabel>
        <FormControl>
          <RadioGroup class="flex flex-col space-y-1" v-bind="componentField">
            <FormItem class="flex items-center space-x-3 space-y-0">
              <FormControl>
                <RadioGroupItem value="free" />
              </FormControl>
              <FormLabel class="font-normal">Free</FormLabel>
            </FormItem>
            <FormItem class="flex items-center space-x-3 space-y-0">
              <FormControl>
                <RadioGroupItem value="pro" />
              </FormControl>
              <FormLabel class="font-normal">Pro ($9/mo)</FormLabel>
            </FormItem>
            <FormItem class="flex items-center space-x-3 space-y-0">
              <FormControl>
                <RadioGroupItem value="enterprise" />
              </FormControl>
              <FormLabel class="font-normal">Enterprise ($29/mo)</FormLabel>
            </FormItem>
          </RadioGroup>
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ value, handleChange }" name="acceptTerms" type="checkbox">
      <FormItem class="flex flex-row items-start space-x-3 space-y-0">
        <FormControl>
          <Checkbox :checked="value" @update:checked="handleChange" />
        </FormControl>
        <div class="space-y-1 leading-none">
          <FormLabel>Accept terms and conditions</FormLabel>
          <FormDescription>
            You agree to our Terms of Service and Privacy Policy.
          </FormDescription>
          <FormMessage />
        </div>
      </FormItem>
    </FormField>

    <Button type="submit">Register</Button>
  </form>
</template>
```

---

## Quick Reference: Component-to-Binding Cheatsheet

| Component | Inside FormField | Standalone |
|---|---|---|
| `Input` | `v-bind="componentField"` | `v-model="value"` |
| `Textarea` | `v-bind="componentField"` | `v-model="value"` |
| `Select` | `v-bind="componentField"` on `<Select>` | `v-model="value"` on `<Select>` |
| `RadioGroup` | `v-bind="componentField"` on `<RadioGroup>` | `v-model="value"` on `<RadioGroup>` |
| `Slider` | `v-bind="componentField"` | `v-model="value"` (array) |
| `NumberField` | `v-bind="componentField"` on `<NumberField>` | `v-model="value"` on `<NumberField>` |
| `InputOTP` | `v-bind="componentField"` | `v-model="value"` |
| `TagsInput` | `v-bind="componentField"` | `v-model="value"` (array) |
| `Checkbox` | `:checked="value" @update:checked="handleChange"` | `v-model="value"` |
| `Switch` | `:checked="value" @update:checked="handleChange"` | `v-model="value"` |

**Key rule:** Checkbox and Switch use `value`/`handleChange` from `v-slot="{ value, handleChange }"` with `type="checkbox"` on FormField. All other components use `componentField` from `v-slot="{ componentField }"`.

---

## Zod Schema Patterns for Forms

```ts
import * as z from 'zod'

// String fields
z.string().min(1, 'Required')
z.string().email('Invalid email')
z.string().url('Invalid URL')
z.string().min(8, 'Min 8 characters').max(100)
z.string().regex(/^[a-zA-Z]+$/, 'Letters only')

// Number fields
z.number().min(0).max(100)
z.coerce.number().min(18, 'Must be 18+')  // coerce: string input -> number

// Boolean fields (checkbox/switch)
z.boolean().default(false)
z.boolean().refine(v => v === true, 'Must accept')  // required checkbox

// Enum fields (select/radio)
z.enum(['option1', 'option2', 'option3'])
z.enum(['option1', 'option2'], { required_error: 'Please select' })

// Array fields (slider, tags, checkbox group)
z.array(z.number()).default([50])           // slider
z.array(z.string()).min(1, 'Add at least one')  // tags/checkbox group

// Optional fields
z.string().optional()
z.string().nullable()

// Date fields
z.date({ required_error: 'Pick a date' })
z.coerce.date()

// Nested objects
z.object({
  street: z.string(),
  city: z.string(),
  zip: z.string().regex(/^\d{5}$/, 'Invalid zip'),
})
```
