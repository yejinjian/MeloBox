---
title: "Accessibility Basics"
description: "Reka UI built-in a11y for 16 components. Heading hierarchy rules. Icon-only buttons: aria-label, sr-only patterns. Form accessibility: FormLabel, error messages, focus management."
tags: [accessibility, a11y, aria, reka-ui, heading, icon-button, form-label, sr-only]
---

## 1. Reka UI Accessibility Primitives

shadcn-vue is built on [Reka UI](https://reka-ui.com) (formerly Radix Vue) primitives. These provide WAI-ARIA compliant accessibility out of the box. **NEVER override or remove built-in a11y features.**

### Built-in Accessibility by Component

| Component | Keyboard Navigation | Focus Management | ARIA Attributes | Screen Reader |
|---|---|---|---|---|
| Dialog | Esc to close, Tab to cycle | Focus trap inside modal | `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby` | Announced on open |
| AlertDialog | Esc to close, Tab to cycle | Focus trap, auto-focus cancel | `role="alertdialog"`, `aria-modal` | Interrupts screen reader |
| DropdownMenu | Arrow keys navigate, Enter selects, Esc closes | Focus first item on open | `role="menu"`, `role="menuitem"`, `aria-expanded` | Menu items announced |
| Select | Arrow keys navigate, Enter selects, Esc closes | Focus on trigger | `role="combobox"`, `aria-expanded`, `aria-selected` | Selected value announced |
| Accordion | Arrow keys between items, Enter/Space toggle | Focus management between triggers | `aria-expanded`, `aria-controls` | Expanded state announced |
| Tabs | Arrow keys between tabs, Enter/Space activate | Focus follows selection | `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected` | Active tab announced |
| Tooltip | Focus shows tooltip, Esc dismisses | Not trapped | `role="tooltip"`, `aria-describedby` | Content announced |
| Popover | Esc to close, Tab to cycle | Focus trap when open | `aria-expanded`, `aria-controls` | Content announced |
| Sheet | Esc to close, Tab to cycle | Focus trap inside sheet | `role="dialog"`, `aria-modal` | Announced on open |
| Command | Arrow keys navigate, Enter selects | Auto-focus search input | `role="listbox"`, `role="option"`, `aria-selected` | Items announced |
| NavigationMenu | Arrow keys between items | Managed by Reka UI | `role="navigation"`, `aria-expanded` | Submenu state announced |
| ContextMenu | Arrow keys navigate, Enter selects, Esc closes | Focus first item on open | `role="menu"`, `role="menuitem"` | Menu items announced |
| Checkbox | Space to toggle | Native focus | `role="checkbox"`, `aria-checked` | State announced |
| RadioGroup | Arrow keys between options | Focus follows selection | `role="radiogroup"`, `role="radio"`, `aria-checked` | Selected option announced |
| Switch | Space to toggle | Native focus | `role="switch"`, `aria-checked` | State announced |
| Slider | Arrow keys adjust value | Native focus | `role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` | Value announced |

### Rule: NEVER Override Built-in Accessibility

```vue
<!-- CORRECT: Let Reka UI handle ARIA and focus -->
<Dialog>
  <DialogTrigger as-child>
    <Button variant="outline">Open</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm Action</DialogTitle>
      <DialogDescription>This will delete your account.</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

```vue
<!-- INCORRECT: Overriding built-in ARIA attributes -->
<Dialog>
  <DialogTrigger as-child>
    <Button variant="outline" role="link">Open</Button>  <!-- WRONG: overrides role -->
  </DialogTrigger>
  <DialogContent aria-modal="false">  <!-- WRONG: overrides modal behavior -->
    <DialogHeader>
      <DialogTitle aria-hidden="true">Confirm Action</DialogTitle>  <!-- WRONG: hides from screen reader -->
      <DialogDescription>This will delete your account.</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

```vue
<!-- INCORRECT: Adding redundant or conflicting handlers -->
<DropdownMenu>
  <DropdownMenuTrigger as-child>
    <!-- WRONG: Manual keydown handler conflicts with Reka UI's built-in keyboard navigation -->
    <Button @keydown.enter="toggleMenu" @keydown.space="toggleMenu">
      Actions
    </Button>
  </DropdownMenuTrigger>
</DropdownMenu>
```

---

## 2. Heading Hierarchy

### Rules

| Rule | Description |
|---|---|
| Start with `<h1>` | Every page must have exactly one `<h1>` |
| Sequential levels | After `<h1>`, use `<h2>`, then `<h3>`, etc. |
| Never skip levels | Do not jump from `<h1>` to `<h3>` or `<h2>` to `<h4>` |
| Can go back up | After `<h3>`, the next heading can be `<h2>` (new section) |
| One `<h1>` per page | Multiple `<h1>` elements confuse screen readers |
| Use for structure only | Do not use heading tags for visual styling; use Tailwind classes instead |

### Skip Level Consequences

| Issue | Impact |
|---|---|
| Skipped heading level | Screen readers announce broken document outline |
| Multiple `<h1>` tags | Confuses page structure for assistive technology |
| Heading used for styling | Screen reader users hear false document structure |

**Correct -- sequential heading levels:**
```vue
<template>
  <div>
    <h1 class="text-3xl font-bold">Dashboard</h1>

    <section>
      <h2 class="text-2xl font-semibold">Recent Activity</h2>
      <h3 class="text-xl font-medium">Today</h3>
      <p>Activity items...</p>
      <h3 class="text-xl font-medium">Yesterday</h3>
      <p>Activity items...</p>
    </section>

    <section>
      <h2 class="text-2xl font-semibold">Statistics</h2>
      <p>Stats content...</p>
    </section>
  </div>
</template>
```

**Incorrect -- skipped levels and styling misuse:**
```vue
<template>
  <div>
    <h1 class="text-3xl font-bold">Dashboard</h1>

    <section>
      <!-- WRONG: Skipped h2 -->
      <h3 class="text-2xl font-semibold">Recent Activity</h3>

      <!-- WRONG: Using heading for visual styling, not structure -->
      <h4 class="text-lg font-bold text-primary">This is not a real section heading</h4>
      <p>Some content...</p>
    </section>

    <!-- WRONG: Second h1 on page -->
    <h1 class="text-2xl font-semibold">Statistics</h1>
  </div>
</template>
```

---

## 3. Icon-only Buttons

Every interactive element without visible text MUST have an accessible name via `aria-label` or `sr-only` text.

### Accessibility Attributes for Interactive Elements

| Element Type | Required Attribute | Purpose |
|---|---|---|
| Icon-only button | `aria-label="description"` | Provides accessible name for screen readers |
| Icon-only link | `aria-label="description"` | Describes link destination |
| Toggle button | `aria-label` + `aria-pressed` | Describes action and current state |
| Icon-only menu trigger | `aria-label="description"` | Identifies the menu |
| Close button | `aria-label="Close"` or `sr-only` text | Identifies the action |
| Icon with decorative role | `aria-hidden="true"` | Hides from screen readers when text is present |

### Pattern 1: aria-label

**Correct:**
```vue
<Button variant="ghost" size="icon" aria-label="Close dialog">
  <X class="h-4 w-4" />
</Button>

<Button variant="ghost" size="icon" aria-label="Delete item">
  <Trash2 class="h-4 w-4" />
</Button>

<Button variant="outline" size="icon" aria-label="Open settings">
  <Settings class="h-4 w-4" />
</Button>
```

**Incorrect:**
```vue
<!-- WRONG: No accessible name -->
<Button variant="ghost" size="icon">
  <X class="h-4 w-4" />
</Button>

<!-- WRONG: aria-label repeats icon name, not action -->
<Button variant="ghost" size="icon" aria-label="X icon">
  <X class="h-4 w-4" />
</Button>

<!-- WRONG: title is not a reliable accessible name -->
<Button variant="ghost" size="icon" title="Close">
  <X class="h-4 w-4" />
</Button>
```

### Pattern 2: sr-only Text

**Correct:**
```vue
<Button variant="ghost" class="h-8 w-8 p-0">
  <span class="sr-only">Open menu</span>
  <MoreHorizontal class="h-4 w-4" />
</Button>

<Button variant="ghost" class="h-8 w-8 p-0">
  <span class="sr-only">Toggle theme</span>
  <Sun class="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
  <Moon class="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
</Button>
```

### Pattern 3: Buttons with Icon AND Text

When visible text is present, the icon should be hidden from screen readers:

```vue
<!-- CORRECT: Icon is decorative, text provides accessible name -->
<Button>
  <Plus class="mr-2 h-4 w-4" aria-hidden="true" />
  Add Item
</Button>

<!-- CORRECT: No aria-hidden needed when the button text is sufficient -->
<Button>
  <Download class="mr-2 h-4 w-4" />
  Download Report
</Button>
```

---

## 4. Form Accessibility

### FormLabel Requirement

Every input MUST have a `FormLabel`. The `FormField` + `FormItem` + `FormLabel` + `FormControl` + `FormMessage` hierarchy automatically generates correct `id`, `for`, and `aria-describedby` associations via Reka UI.

| Component | Role | Required |
|---|---|---|
| `FormField` | Wrapper that provides field context and validation state | Yes |
| `FormItem` | Groups label, control, description, and message | Yes |
| `FormLabel` | Visible label linked to input via `for` attribute | Yes |
| `FormControl` | Wrapper that applies `aria-describedby` and `aria-invalid` | Yes |
| `FormDescription` | Hint text linked via `aria-describedby` | Optional |
| `FormMessage` | Error message linked via `aria-describedby`, shown on validation failure | Yes |

**Correct -- complete accessible form:**
```vue
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

const formSchema = toTypedSchema(z.object({
  email: z.string().email('Please enter a valid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
}))

const { handleSubmit } = useForm({
  validationSchema: formSchema,
})

const onSubmit = handleSubmit((values) => {
  console.log(values)
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-6">
    <FormField v-slot="{ componentField }" name="name">
      <FormItem>
        <FormLabel>Full Name</FormLabel>
        <FormControl>
          <Input type="text" placeholder="John Doe" v-bind="componentField" />
        </FormControl>
        <FormDescription>Your public display name.</FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel>Email Address</FormLabel>
        <FormControl>
          <Input type="email" placeholder="john@example.com" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <Button type="submit">Submit</Button>
  </form>
</template>
```

**Incorrect -- missing form accessibility:**
```vue
<template>
  <form @submit.prevent="onSubmit" class="space-y-6">
    <!-- WRONG: No FormLabel — screen reader cannot identify the input -->
    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormControl>
          <Input type="email" placeholder="Enter email" v-bind="componentField" />
        </FormControl>
      </FormItem>
    </FormField>

    <!-- WRONG: Using plain label instead of FormLabel breaks auto-association -->
    <FormField v-slot="{ componentField }" name="name">
      <FormItem>
        <label>Name</label>
        <FormControl>
          <Input type="text" v-bind="componentField" />
        </FormControl>
      </FormItem>
    </FormField>

    <!-- WRONG: No FormMessage — validation errors are not announced -->
    <FormField v-slot="{ componentField }" name="phone">
      <FormItem>
        <FormLabel>Phone</FormLabel>
        <FormControl>
          <Input type="tel" v-bind="componentField" />
        </FormControl>
      </FormItem>
    </FormField>
  </form>
</template>
```

### Required Field Indication

```vue
<!-- CORRECT: Visual and semantic required indication -->
<FormField v-slot="{ componentField }" name="email">
  <FormItem>
    <FormLabel>
      Email <span class="text-destructive" aria-hidden="true">*</span>
      <span class="sr-only">(required)</span>
    </FormLabel>
    <FormControl>
      <Input type="email" required v-bind="componentField" />
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>
```

### Focus Management on Validation Errors

```vue
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { nextTick } from 'vue'

const { handleSubmit, errors } = useForm({ ... })

const onSubmit = handleSubmit(
  (values) => { /* success */ },
  (errors) => {
    // Focus the first invalid field on validation failure
    nextTick(() => {
      const firstError = document.querySelector('[aria-invalid="true"]')
      if (firstError instanceof HTMLElement) {
        firstError.focus()
      }
    })
  }
)
</script>
```

---

