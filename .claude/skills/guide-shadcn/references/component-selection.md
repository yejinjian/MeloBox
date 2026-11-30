---
title: Component Selection & Catalog
description: "Mandatory rule: if shadcn-vue component exists — MUST use it. Full catalog of 65+ components organized by category with sub-parts. Decision tree for component selection. Import from @/components/ui/. Installation via CLI. Nuxt auto-import with prefix."
tags: [component, catalog, selection, mandatory, ui, reka-ui, installation, import, nuxt]
---

# Component Selection

## 1. Mandatory Rule

**MANDATORY RULE:** If a shadcn-vue component exists for your use case, you MUST use it. Never create custom components when shadcn-vue equivalents exist. Never use raw HTML elements with Tailwind classes when a shadcn-vue component covers the same purpose.

### Decision Tree

```
Need ANY UI element?
  1. Check this catalog below OR check @/components/ui/ directory
  2. If component exists in shadcn-vue → MUST use it
  3. If component exists but is not installed → install it first with CLI
  4. If no shadcn-vue component exists → check if Reka UI primitive exists
  5. If no primitive exists → create custom component with Tailwind
  6. NEVER skip steps 1-3
```

### Incorrect — custom elements instead of shadcn-vue

```vue
<!-- WRONG: custom button with Tailwind -->
<button class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600" @click="handle">
  Click me
</button>

<!-- WRONG: custom input with Tailwind -->
<input class="border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" v-model="val" />

<!-- WRONG: custom card with Tailwind -->
<div class="border rounded-lg p-6 shadow-md">
  <h3 class="text-lg font-bold">Title</h3>
  <p>Card content</p>
</div>

<!-- WRONG: custom modal with Tailwind -->
<div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center">
  <div class="bg-white rounded-lg p-6">Modal content</div>
</div>

<!-- WRONG: custom select with Tailwind -->
<select class="border rounded px-3 py-2">
  <option>Option 1</option>
</select>

<!-- WRONG: custom tooltip with Tailwind -->
<div class="relative group">
  <span>Hover me</span>
  <div class="hidden group-hover:block absolute bg-black text-white text-xs p-2 rounded">
    Tooltip
  </div>
</div>
```

### Correct — shadcn-vue components

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogDescription,
  DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from '@/components/ui/select'
import {
  Tooltip, TooltipContent,
  TooltipProvider, TooltipTrigger
} from '@/components/ui/tooltip'
</script>

<template>
  <!-- CORRECT: shadcn-vue Button -->
  <Button @click="handle">Click me</Button>

  <!-- CORRECT: shadcn-vue Input -->
  <Input v-model="val" />

  <!-- CORRECT: shadcn-vue Card -->
  <Card>
    <CardHeader>
      <CardTitle>Title</CardTitle>
    </CardHeader>
    <CardContent>Card content</CardContent>
  </Card>

  <!-- CORRECT: shadcn-vue Dialog -->
  <Dialog>
    <DialogTrigger as-child>
      <Button>Open</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Modal Title</DialogTitle>
        <DialogDescription>Modal content</DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>

  <!-- CORRECT: shadcn-vue Select -->
  <Select>
    <SelectTrigger>
      <SelectValue placeholder="Pick one" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="1">Option 1</SelectItem>
    </SelectContent>
  </Select>

  <!-- CORRECT: shadcn-vue Tooltip -->
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger>Hover me</TooltipTrigger>
      <TooltipContent>Tooltip</TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
```

---

## 2. Complete Component Catalog

> This is a **lookup index** only. For full code examples, props, and usage patterns, see the detailed reference files (basic-components.md, forms.md, overlays.md, layout-navigation.md, data-display.md, advanced.md).

### Basic UI

| Component | Sub-components | Purpose |
|---|---|---|
| **Alert** | `Alert`, `AlertTitle`, `AlertDescription` | Callout message to attract attention. Variants: `default`, `destructive` |
| **Avatar** | `Avatar`, `AvatarImage`, `AvatarFallback` | User image with fallback initials |
| **Badge** | `Badge` | Small status descriptor. Variants: `default`, `secondary`, `outline`, `destructive` |
| **Button** | `Button` | Interactive button. Variants: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`. Sizes: `default`, `sm`, `lg`, `icon` |
| **ButtonGroup** | `ButtonGroup`, `ButtonGroupItem` | Groups buttons with connected borders |
| **Card** | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Container for grouped content with header/footer |
| **Empty** | `Empty`, `EmptyIcon`, `EmptyTitle`, `EmptyDescription`, `EmptyActions` | Empty state placeholder when no data is available |
| **Item** | `Item`, `ItemIcon`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemAction` | Structured list item with icon, title, description, trailing action |
| **Kbd** | `Kbd` | Keyboard shortcut display |
| **Separator** | `Separator` | Visual divider. Orientation: `horizontal`, `vertical` |
| **Skeleton** | `Skeleton` | Placeholder loading animation (style via class) |
| **Spinner** | `Spinner` | Loading indicator. Sizes: `sm`, `default`, `lg` |
| **Progress** | `Progress` | Horizontal progress bar (0-100) |

### Form

| Component | Sub-components | Purpose |
|---|---|---|
| **Form** | `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage` | Full form validation with vee-validate + zod |
| **Field** | `Field`, `FieldContent`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldLabel`, `FieldLegend`, `FieldSeparator`, `FieldSet`, `FieldTitle` | Lightweight field layout (alternative to full Form) |
| **Input** | `Input` | Standard text input. Supports all HTML input types |
| **Checkbox** | `Checkbox` | Boolean toggle |
| **RadioGroup** | `RadioGroup`, `RadioGroupItem` | Single selection from a list |
| **Select** | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton` | Dropdown selection |
| **Slider** | `Slider` | Range input for numeric values |
| **Switch** | `Switch` | Toggle switch for on/off states |
| **Textarea** | `Textarea` | Multi-line text input |
| **Label** | `Label` | Accessible label for form controls |
| **NumberField** | `NumberField`, `NumberFieldContent`, `NumberFieldDecrement`, `NumberFieldIncrement`, `NumberFieldInput` | Numeric input with increment/decrement buttons |
| **PinInput** | `PinInput`, `PinInputGroup`, `PinInputInput`, `PinInputSeparator` | PIN / verification code input |
| **TagsInput** | `TagsInput`, `TagsInputInput`, `TagsInputItem`, `TagsInputItemDelete`, `TagsInputItemText` | Input for adding/removing tags |
| **InputOTP** | `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator` | One-time password input with grouped slots |
| **InputGroup** | `InputGroup`, `InputGroupAddon` | Groups input with prefix/suffix addons (icons, text, buttons) |
| **AutoForm** | `AutoForm`, `AutoFormField`, `AutoFormFieldBoolean`, `AutoFormFieldDate`, `AutoFormFieldEnum`, `AutoFormFieldFile`, `AutoFormFieldInput`, `AutoFormFieldNumber`, `AutoFormFieldTextarea`, `AutoFormLabel` | Auto-generates forms from a Zod schema |

### Layout & Navigation

| Component | Sub-components | Purpose |
|---|---|---|
| **Accordion** | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` | Vertically collapsing content sections. Type: `single`, `multiple` |
| **Breadcrumb** | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis` | Navigation breadcrumb trail |
| **Collapsible** | `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` | Simple expand/collapse container |
| **NavigationMenu** | `NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `NavigationMenuIndicator`, `NavigationMenuViewport` | Top-level site navigation with dropdown support |
| **Sidebar** | `SidebarProvider`, `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarGroupContent`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton`, `SidebarInset`, `SidebarTrigger`, `SidebarRail` | Application sidebar navigation with collapsible groups |
| **Tabs** | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | Tabbed content panels |
| **Pagination** | `Pagination`, `PaginationList`, `PaginationListItem`, `PaginationFirst`, `PaginationPrev`, `PaginationNext`, `PaginationLast`, `PaginationEllipsis` | Page navigation controls |
| **ScrollArea** | `ScrollArea`, `ScrollBar` | Custom scrollbar container |
| **Resizable** | `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` | Resizable panel groups with drag handles |
| **AspectRatio** | `AspectRatio` | Maintains consistent width-to-height ratio |
| **Stepper** | `Stepper`, `StepperItem`, `StepperTrigger`, `StepperTitle`, `StepperDescription`, `StepperContent`, `StepperSeparator` | Multi-step process indicator with navigation |
| **Carousel** | `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext` | Embla-based carousel with swipe and autoplay support |

### Data Display

| Component | Sub-components | Purpose |
|---|---|---|
| **Table** | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, `TableFooter` | Structured data in rows and columns |
| **Calendar** | `Calendar`, `CalendarCell`, `CalendarCellTrigger`, `CalendarGrid`, `CalendarGridBody`, `CalendarGridHead`, `CalendarGridRow`, `CalendarHeadCell`, `CalendarHeader`, `CalendarHeading`, `CalendarNextButton`, `CalendarPrevButton` | Date picker calendar |
| **RangeCalendar** | `RangeCalendar` (same sub-components as Calendar) | Date range selection calendar |
| **Toggle** | `Toggle` | Two-state button (pressed/not pressed). Variants: `default`, `outline` |
| **ToggleGroup** | `ToggleGroup`, `ToggleGroupItem` | Group of toggle buttons. Type: `single`, `multiple` |

### Overlays

| Component | Sub-components | Purpose |
|---|---|---|
| **Dialog** | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`, `DialogScrollContent` | Modal dialog overlay |
| **AlertDialog** | `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel` | Confirmation dialog (cannot dismiss by clicking outside) |
| **Sheet** | `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`, `SheetClose` | Slide-in panel from screen edge. Side: `top`, `right`, `bottom`, `left` |
| **Popover** | `Popover`, `PopoverTrigger`, `PopoverContent` | Floating content anchored to a trigger |
| **Tooltip** | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` | Brief text popup on hover |
| **HoverCard** | `HoverCard`, `HoverCardTrigger`, `HoverCardContent` | Rich content card on hover |
| **DropdownMenu** | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuGroup`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`, `DropdownMenuPortal` | Button-triggered dropdown menu |
| **ContextMenu** | `ContextMenu`, `ContextMenuTrigger`, `ContextMenuContent`, `ContextMenuItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuLabel`, `ContextMenuSeparator`, `ContextMenuShortcut`, `ContextMenuGroup`, `ContextMenuSub`, `ContextMenuSubTrigger`, `ContextMenuSubContent` | Right-click context menu |
| **Drawer** | `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerFooter`, `DrawerClose` | Bottom sheet / drawer overlay (mobile-friendly) |
| **Sonner** | `Toaster` | Toast notifications (mount once in layout). Use `toast()` from `vue-sonner` to trigger |

### Advanced

| Component | Sub-components | Purpose |
|---|---|---|
| **Command** | `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`, `CommandShortcut`, `CommandDialog` | Searchable command palette / list |
| **Combobox** | `ComboboxAnchor`, `ComboboxInput`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxItem`, `ComboboxItemIndicator`, `ComboboxList`, `ComboboxTrigger`, `ComboboxContent` | Searchable select with autocomplete. Can also compose with Popover + Command |
| **Menubar** | `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarContent`, `MenubarItem`, `MenubarCheckboxItem`, `MenubarRadioGroup`, `MenubarRadioItem`, `MenubarSeparator`, `MenubarShortcut`, `MenubarSub`, `MenubarSubTrigger`, `MenubarSubContent` | Horizontal menu bar with dropdowns (desktop app-style) |
| **Chart** | `AreaChart`, `BarChart`, `DonutChart`, `LineChart` | Data visualization with Unovis. Area, Bar, Donut, Line charts |

---

## 3. Component Installation

### CLI Installation (Recommended)

Install any component using the shadcn-vue CLI:

```bash
# Install a single component
npx shadcn-vue@latest add button

# Install multiple components at once
npx shadcn-vue@latest add button card input dialog

# Initialize project with components
npx shadcn-vue@latest init
```

### Manual Installation

Each component lives in `@/components/ui/{component-name}/`. If the CLI is not available:

1. Copy the component source files into `components/ui/{name}/`
2. Install the required Reka UI primitive dependency (e.g., `npm install reka-ui`)
3. Ensure `class-variance-authority` and `clsx` + `tailwind-merge` are installed

### Nuxt Setup

For Nuxt projects, install the `shadcn-nuxt` module for auto-imports:

```bash
npx nuxi@latest module add shadcn-nuxt
```

Configure in `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  modules: ['shadcn-nuxt'],
  shadcn: {
    /**
     * Prefix for all the imported component
     * @default ""
     */
    prefix: '',
    /**
     * Directory that the component lives in.
     * @default "./components/ui"
     */
    componentDir: './components/ui',
  },
})
```

Then install components using the same CLI:

```bash
npx shadcn-vue@latest add button card input
```

---

## 4. Import Patterns

### Correct — Import specific sub-components (SPA / Vite)

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogDescription,
  DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog'
</script>
```

### Incorrect — Wildcard / barrel imports

```vue
<script setup lang="ts">
// WRONG: wildcard import
import * as UI from '@/components/ui'

// WRONG: importing from wrong path
import { Button } from '@/components/ui'

// WRONG: importing from reka-ui directly instead of shadcn-vue wrapper
import { DialogRoot } from 'reka-ui'
</script>
```

### Nuxt — Auto-imported (no import statements needed)

When using `shadcn-nuxt` module with default config (`prefix: ''`):

```vue
<template>
  <!-- Components are auto-imported, no script imports needed -->
  <Button variant="outline">Click me</Button>
  <Card>
    <CardHeader>
      <CardTitle>Title</CardTitle>
    </CardHeader>
    <CardContent>Content</CardContent>
  </Card>
</template>
```

With a prefix configured (`prefix: 'Ui'`):

```vue
<template>
  <!-- All components prefixed with Ui -->
  <UiButton variant="outline">Click me</UiButton>
  <UiCard>
    <UiCardHeader>
      <UiCardTitle>Title</UiCardTitle>
    </UiCardHeader>
    <UiCardContent>Content</UiCardContent>
  </UiCard>
</template>
```

### Incorrect — Importing in Nuxt when auto-import is configured

```vue
<script setup lang="ts">
// WRONG in Nuxt with shadcn-nuxt: manual imports are redundant
import { Button } from '@/components/ui/button'
</script>
```
