---
title: "AutoForm"
description: "Schema-driven form generator that automatically creates form fields from a zod schema."
tags: [AutoForm, schema, zod, auto, generate, rapid, prototyping, admin, fieldConfig]
---

# AutoForm

Schema-driven form generator. Automatically creates form fields from a zod schema. Best for rapid prototyping and admin panels.

| Prop | Type | Default | Description |
|---|---|---|---|
| `schema` | `ZodObject` | required | Zod schema defining form fields |
| `form` | `ReturnType<typeof useForm>` | -- | vee-validate form instance |
| `fieldConfig` | `Record<string, FieldConfig>` | -- | Per-field customization |
| `onSubmit` | `(values) => void` | -- | Submit handler |

## FieldConfig Options

| Option | Type | Description |
|---|---|---|
| `component` | `Component \| string` | Override the default component for a field |
| `label` | `string` | Custom label (defaults to field name) |
| `description` | `string` | Helper text below the field |
| `inputProps` | `Record<string, any>` | Props passed to the input component |
| `hideLabel` | `boolean` | Hide the label |

**Import:**
```ts
import AutoForm from '@/components/ui/auto-form/AutoForm.vue'
```

**Basic usage:**
```vue
<script setup lang="ts">
import AutoForm from '@/components/ui/auto-form/AutoForm.vue'
import * as z from 'zod'

const schema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  age: z.coerce.number().min(18, 'Must be 18+'),
  bio: z.string().optional(),
})

function onSubmit(values: z.infer<typeof schema>) {
  console.log('Submitted:', values)
}
</script>

<template>
  <AutoForm :schema="schema" :on-submit="onSubmit" />
</template>
```

**With useForm and fieldConfig:**
```vue
<script setup lang="ts">
import AutoForm from '@/components/ui/auto-form/AutoForm.vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'

const schema = z.object({
  username: z.string().min(2),
  email: z.string().email(),
  role: z.enum(['admin', 'editor', 'viewer']),
  bio: z.string().optional(),
  acceptTerms: z.boolean().refine(v => v === true, 'You must accept the terms'),
})

const form = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: {
    role: 'viewer',
    acceptTerms: false,
  },
})
</script>

<template>
  <AutoForm
    :form="form"
    :schema="schema"
    :field-config="{
      bio: {
        component: 'textarea',
        inputProps: { placeholder: 'Tell us about yourself...', class: 'min-h-[100px]' },
      },
      acceptTerms: {
        label: 'I accept the terms and conditions',
      },
    }"
  />
</template>
```

**Schema type to component mapping:**

| Zod Type | Generated Component |
|---|---|
| `z.string()` | Input (text) |
| `z.string().email()` | Input (email) |
| `z.number()` / `z.coerce.number()` | Input (number) |
| `z.boolean()` | Checkbox |
| `z.enum([...])` | Select |
| `z.date()` | DatePicker |
| `z.string().optional()` | Input (text, not required) |
