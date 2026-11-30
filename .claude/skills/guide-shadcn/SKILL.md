---
name: guide-shadcn
description: "Use proactively when building UI with shadcn-vue components, forms, dialogs, or any user interface elements. MUST check before creating custom UI components — shadcn-vue component may already exist. Also use when user mentions shadcn, reka, ui component, dialog, dropdown, sheet, form, button, input, card, table, sidebar, command palette, combobox, toast, sonner, data table, tanstack, popover, tooltip, accordion, tabs, alert dialog, pagination, calendar, navigation menu, drawer, context menu, menubar, hover card, collapsible, resizable, aspect ratio, pin input, tags input, number field, toggle, breadcrumb, scroll area, skeleton, progress, badge, avatar, alert, separator, field, input-otp, auto-form, chart, carousel, range calendar, date picker, stepper, spinner, kbd, keyboard shortcut, button group, input group, empty state, item, loading indicator."
metadata:
  library: shadcn-vue
  library_version: "1.0.4"
  ui_engine: Reka UI
  last_updated: "2026-03-15"
---

# shadcn-vue Component Reference (v1.0.4, Reka UI)

66 reference documents with accurate props, composition patterns, and code examples for shadcn-vue. This skill exists because shadcn-vue uses **Reka UI** (not Radix Vue), has unique binding patterns, strict component composition rules, and specific gotchas that differ from general Vue/UI knowledge. AI training data frequently contains outdated or incorrect patterns — always read the reference before using a component.

## CRITICAL: Read Before Use Rule

**NEVER implement a shadcn-vue component without first reading its reference file.**

Follow this process for every UI task:

1. **New project or adding shadcn-vue** — read `references/installation.md` for setup, CLI, and dependencies
2. **Identify which components are needed** — scan the Component Catalog below
3. **Read `references/component-selection.md`** first if unsure which component to use — it has a decision tree and the full 65+ component catalog
4. **Read the reference file for EACH component** before writing any code
5. **During development**, if a new component is needed that was not read yet — STOP, read its reference, then continue
6. **Read `references/theming-and-styling.md`** when working with colors, variants, or dark mode

Install missing components: `npx shadcn-vue@latest add [component-name]`

## What is FORBIDDEN

- Creating custom components when shadcn-vue versions exist (check catalog first)
- Hardcoding colors (`bg-blue-500`, `#ff0000`) — use CSS variables: `bg-primary`, `text-muted-foreground`
- `v-model:checked` for Switch/Checkbox — use `v-model` or `:checked` + `@update:checked`
- Forms without zod validation (`@vee-validate/zod` + `toTypedSchema`)
- Skipping component composition — always use full part structure (e.g. Card + CardHeader + CardContent)
- Overriding Reka UI accessibility features (keyboard nav, focus management, ARIA)

## What is REQUIRED

- Form pattern: zod schema -> `toTypedSchema` -> `useForm` -> `FormField` -> `v-bind="componentField"`
- `cn()` utility for merging Tailwind classes on shadcn components
- `as-child` on overlay triggers to avoid extra DOM elements
- `TooltipProvider` wrapper in App.vue/layout for all tooltips
- `pointer-events-auto` on Sonner Toaster when used with Dialog
- `valueUpdater` utility for TanStack table state management

---

## Component Catalog

Use this catalog to identify which components exist and which reference to read. Grouped by function.

### Setup & Theming

| Reference                           | What it covers                                                                         |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| `references/installation.md`        | **NEW PROJECT** — Vite/Nuxt setup, CLI init, add/diff commands, dependencies, packages |
| `references/component-selection.md` | **START HERE** — decision tree, full 65+ catalog, CLI install, import patterns         |
| `references/theming-and-styling.md` | CSS variables (OKLCH), CVA variants, `cn()`, dark mode, styling matrix                 |

### Basic UI Components

| Component    | Reference                    | Key details                                                                             |
| ------------ | ---------------------------- | --------------------------------------------------------------------------------------- |
| Button       | `references/button.md`       | 6 variants, 5 sizes, `as-child`, loading state                                          |
| Button Group | `references/button-group.md` | Groups buttons with connected borders, horizontal/vertical                              |
| Card         | `references/card.md`         | 6 sub-parts: Card + CardHeader + CardTitle + CardDescription + CardContent + CardFooter |
| Badge        | `references/badge.md`        | 4 variants, icons, `as-child` link                                                      |
| Avatar       | `references/avatar.md`       | Avatar + AvatarImage + AvatarFallback, sizes, groups                                    |
| Alert        | `references/alert.md`        | default/destructive, icons, dismissible                                                 |
| Empty        | `references/empty.md`        | Empty state with icon, title, description, actions                                      |
| Item         | `references/item.md`         | Structured list item — icon, title, description, trailing action                        |
| Kbd          | `references/kbd.md`          | Keyboard shortcut display, platform-aware modifier symbols                              |
| Separator    | `references/separator.md`    | horizontal/vertical, decorative prop                                                    |
| Skeleton     | `references/skeleton.md`     | loading shapes — card, page, list patterns                                              |
| Spinner      | `references/spinner.md`      | Loading indicator, 3 sizes, inline/button/page patterns                                 |
| Progress     | `references/progress.md`     | model-value, max, getValueLabel                                                         |

### Form Components

**IMPORTANT:** Always read `references/forms-setup.md` first — it covers the entire form pipeline.

| Component    | Reference                    | Key details                                                                             |
| ------------ | ---------------------------- | --------------------------------------------------------------------------------------- |
| Form Setup   | `references/forms-setup.md`  | **READ FIRST** — zod + toTypedSchema + useForm + FormField pipeline, binding cheatsheet |
| Input        | `references/input.md`        | Input + Label, standalone and form usage                                                |
| Textarea     | `references/textarea.md`     | Props, standalone and form usage                                                        |
| Checkbox     | `references/checkbox.md`     | Single boolean, array binding, form pattern                                             |
| Switch       | `references/switch.md`       | `:checked` + `@update:checked` in forms (NOT v-model:checked)                           |
| Select       | `references/select.md`       | 10 sub-components, grouped options, form integration                                    |
| Radio Group  | `references/radio-group.md`  | Nested FormItem per option pattern                                                      |
| Slider       | `references/slider.md`       | Single/multi-thumb, array binding                                                       |
| Number Field | `references/number-field.md` | 5 sub-components, min/max/step, currency                                                |
| Pin Input    | `references/pin-input.md`    | OTP patterns, type/mask, form context                                                   |
| Input Group  | `references/input-group.md`  | Input with prefix/suffix addons (icons, text, buttons)                                  |
| Tags Input   | `references/tags-input.md`   | 6 sub-components, dynamic tags                                                          |
| Auto Form    | `references/auto-form.md`    | Schema-driven form generation, fieldConfig                                              |

### Overlay Components

**IMPORTANT:** Always read `references/overlays-patterns.md` first — it covers the universal Root > Trigger > Content pattern shared by all overlays.

| Component        | Reference                         | Key details                                                                    |
| ---------------- | --------------------------------- | ------------------------------------------------------------------------------ |
| Overlay Patterns | `references/overlays-patterns.md` | **READ FIRST** — Root > Trigger > Content, `as-child`, `v-model:open`, nesting |
| Dialog           | `references/dialog.md`            | 9 sub-parts, programmatic control, forms inside                                |
| Alert Dialog     | `references/alert-dialog.md`      | Confirmation — Cancel + Action, async loading                                  |
| Sheet            | `references/sheet.md`             | side prop (top/bottom/left/right), custom width                                |
| Popover          | `references/popover.md`           | Positioning — side, sideOffset, align, avoidCollisions                         |
| Tooltip          | `references/tooltip.md`           | Requires TooltipProvider in layout, delayDuration                              |
| Hover Card       | `references/hover-card.md`        | Rich hover preview, openDelay/closeDelay                                       |
| Dropdown Menu    | `references/dropdown-menu.md`     | 14 sub-parts, checkboxes, radio groups, sub-menus                              |
| Context Menu     | `references/context-menu.md`      | Right-click menu, shares API with DropdownMenu                                 |
| Drawer           | `references/drawer.md`            | Vaul Vue, snapPoints, responsive Dialog/Drawer pattern                         |

### Layout & Navigation

| Component      | Reference                      | Key details                                                          |
| -------------- | ------------------------------ | -------------------------------------------------------------------- |
| Accordion      | `references/accordion.md`      | type single/multiple, collapsible, disabled                          |
| Tabs           | `references/tabs.md`           | TabsList + TabsTrigger + TabsContent, activation mode                |
| Breadcrumb     | `references/breadcrumb.md`     | 6 sub-parts, Vue Router `as-child`                                   |
| Pagination     | `references/pagination.md`     | Scoped slots, items array, showEdges                                 |
| Scroll Area    | `references/scroll-area.md`    | ScrollArea + ScrollBar, horizontal/vertical                          |
| Calendar       | `references/calendar.md`       | `@internationalized/date`, mode single/multiple/range                |
| Range Calendar | `references/range-calendar.md` | Date range selection, same primitives as Calendar                    |
| Date Picker    | `references/date-picker.md`    | Popover + Calendar composition, single & range date pickers          |
| Carousel       | `references/carousel.md`       | Embla-based carousel, swipe, autoplay, horizontal/vertical           |
| Stepper        | `references/stepper.md`        | Multi-step process indicator, linear/non-linear, horizontal/vertical |
| Toggle         | `references/toggle.md`         | Toggle + ToggleGroup, variants/sizes, pressed state                  |
| Collapsible    | `references/collapsible.md`    | open/defaultOpen, data-state CSS animations                          |
| Resizable      | `references/resizable.md`      | ResizablePanelGroup + ResizablePanel + ResizableHandle               |
| Aspect Ratio   | `references/aspect-ratio.md`   | Fixed ratio containers (16/9, 4/3)                                   |

### Advanced Components

| Component       | Reference                       | Key details                                                   |
| --------------- | ------------------------------- | ------------------------------------------------------------- |
| Command         | `references/command.md`         | Command palette, CommandDialog, useMagicKeys, custom filter   |
| Combobox        | `references/combobox.md`        | Popover + Command composition, searchable select              |
| Sidebar         | `references/sidebar.md`         | 20+ sub-parts, full layout system, collapsible submenu        |
| Sonner (Toast)  | `references/sonner.md`          | Toast variants, promise toast, `pointer-events-auto` fix      |
| Navigation Menu | `references/navigation-menu.md` | 8 sub-parts, `navigationMenuTriggerStyle()`                   |
| Menubar         | `references/menubar.md`         | 14 sub-parts, File/Edit/View pattern                          |
| Chart           | `references/chart.md`           | Area, Bar, Donut, Line charts with Unovis, theme-aware colors |

### Data Table (TanStack)

**Read all three in order** — they form a complete data table implementation guide.

| Reference                            | What it covers                                                             |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `references/data-table-setup.md`     | **1st** — valueUpdater, ColumnDef (16 props), useVueTable (25+ options)    |
| `references/data-table-features.md`  | **2nd** — sorting, filtering, pagination, visibility, selection, expansion |
| `references/data-table-component.md` | **3rd** — full generic DataTable SFC, FlexRender, Table sub-components     |

### Accessibility & Performance

| Reference                                | What it covers                                                    |
| ---------------------------------------- | ----------------------------------------------------------------- |
| `references/accessibility-basics.md`     | Reka UI a11y, heading hierarchy, icon buttons, form accessibility |
| `references/accessibility-navigation.md` | Landmarks, keyboard navigation for 13 component types             |
| `references/performance.md`              | Lazy loading, tree-shaking, 5 Skeleton loading patterns           |
