---
title: "DataTable Setup"
description: "TanStack vue-table setup — valueUpdater utility, package dependencies, ColumnDef (16 properties, accessorKey vs accessorFn), useVueTable options (25+), state management pattern. 6 column examples: text, sortable, formatted, checkbox, actions."
tags: [data-table, tanstack, vue-table, ColumnDef, useVueTable, valueUpdater, column-def]
---

---

## 1. Required Setup

### Package Dependencies

```bash
npx shadcn-vue@latest add table
npm install @tanstack/vue-table
```

Additional shadcn-vue components used in a full DataTable: `button`, `input`, `dropdown-menu`, `checkbox`.

```bash
npx shadcn-vue@latest add button input dropdown-menu checkbox
```

### valueUpdater Utility

TanStack Table manages state via updater functions (like React's `setState`). Vue uses `ref`. The `valueUpdater` bridges these two patterns. **This utility is required** -- without it, sorting, filtering, visibility, and selection state will not sync.

Add to `@/lib/utils.ts`:

```typescript
import type { Updater } from '@tanstack/vue-table'
import type { Ref } from 'vue'

export function valueUpdater<T extends Updater<any>>(updaterOrValue: T, ref: Ref) {
  ref.value = typeof updaterOrValue === 'function'
    ? updaterOrValue(ref.value)
    : updaterOrValue
}
```

**How it works:** When TanStack calls `onSortingChange(updater)`, the `updater` is either a new value or a function that takes the old value and returns the new value. `valueUpdater` handles both cases and writes the result to the Vue `ref`.

**Incorrect -- assigning directly without handling function updaters:**
```typescript
// WRONG: breaks when TanStack passes a function updater
onSortingChange: (value) => { sorting.value = value },
```

**Correct -- using valueUpdater:**
```typescript
onSortingChange: updaterOrValue => valueUpdater(updaterOrValue, sorting),
```

---

## 2. Column Definitions (ColumnDef)

### ColumnDef\<TData, TValue\> Props

| Prop | Type | Description |
|---|---|---|
| `id` | `string` | Unique column identifier. Required when no `accessorKey` is provided (e.g., display-only columns like select/actions). |
| `accessorKey` | `keyof TData & string` | Key on the data object to access the cell value. Also serves as the column `id`. |
| `accessorFn` | `(row: TData) => TValue` | Function to derive the cell value from the row. Use when value needs transformation or comes from nested properties. |
| `header` | `string \| ((props: HeaderContext) => VNode)` | Static string label, or render function using `h()` for interactive headers (e.g., sort buttons). |
| `cell` | `((props: CellContext) => VNode)` | Render function for the cell content. Defaults to displaying the raw accessor value. |
| `footer` | `string \| ((props: HeaderContext) => VNode)` | Footer cell content. |
| `enableSorting` | `boolean` | Whether column is sortable. Default: `true`. Set `false` to exclude from sorting (e.g., checkbox/action columns). |
| `enableHiding` | `boolean` | Whether column can be hidden via visibility toggle. Default: `true`. Set `false` for essential columns. |
| `enableColumnFilter` | `boolean` | Whether column supports filtering. Default: `true`. |
| `enableResizing` | `boolean` | Whether column supports resizing. Default: `true`. |
| `size` | `number` | Default column width in pixels. |
| `minSize` | `number` | Minimum column width. |
| `maxSize` | `number` | Maximum column width. |
| `meta` | `Record<string, any>` | Custom metadata attached to the column. Accessible via `column.columnDef.meta`. |
| `filterFn` | `FilterFn \| string` | Custom filter function or built-in filter name (`'includesString'`, `'equalsString'`, `'arrIncludes'`, etc.). |
| `sortingFn` | `SortingFn \| string` | Custom sorting function or built-in name (`'alphanumeric'`, `'datetime'`, `'basic'`, etc.). |
| `sortDescFirst` | `boolean` | If `true`, first sort click goes descending. Default: `false`. |

### accessorKey vs accessorFn

```typescript
// accessorKey: simple direct property access
{
  accessorKey: 'email',
  header: 'Email',
}

// accessorFn: derived/nested values
{
  id: 'fullName',
  accessorFn: (row) => `${row.firstName} ${row.lastName}`,
  header: 'Full Name',
}

// accessorFn: nested object
{
  id: 'city',
  accessorFn: (row) => row.address.city,
  header: 'City',
}
```

### Example 1: Simple Text Column

```typescript
import type { ColumnDef } from '@tanstack/vue-table'

interface Payment {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'success' | 'failed'
  email: string
}

const statusColumn: ColumnDef<Payment> = {
  accessorKey: 'status',
  header: 'Status',
}
```

### Example 2: Sortable Column with Button Header

```typescript
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Button } from '@/components/ui/button'
import { ArrowUpDown } from 'lucide-vue-next'

const emailColumn: ColumnDef<Payment> = {
  accessorKey: 'email',
  header: ({ column }) => {
    return h(Button, {
      variant: 'ghost',
      onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
    }, () => ['Email', h(ArrowUpDown, { class: 'ml-2 h-4 w-4' })])
  },
}
```

### Example 3: Formatted Cell (Currency)

```typescript
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'

const amountColumn: ColumnDef<Payment> = {
  accessorKey: 'amount',
  header: () => h('div', { class: 'text-right' }, 'Amount'),
  cell: ({ row }) => {
    const amount = Number.parseFloat(row.getValue('amount'))
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
    return h('div', { class: 'text-right font-medium' }, formatted)
  },
}
```

### Example 4: Date Formatted Cell

```typescript
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'

interface Order {
  id: string
  createdAt: string
  total: number
}

const dateColumn: ColumnDef<Order> = {
  accessorKey: 'createdAt',
  header: 'Date',
  cell: ({ row }) => {
    const date = new Date(row.getValue('createdAt'))
    return h('div', {}, date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }))
  },
  sortingFn: 'datetime',
}
```

### Example 5: Checkbox Selection Column

```typescript
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'

const selectColumn: ColumnDef<Payment> = {
  id: 'select',
  header: ({ table }) => h(Checkbox, {
    'modelValue': table.getIsAllPageRowsSelected(),
    'onUpdate:modelValue': (value: boolean) => table.toggleAllPageRowsSelected(!!value),
    'ariaLabel': 'Select all',
  }),
  cell: ({ row }) => h(Checkbox, {
    'modelValue': row.getIsSelected(),
    'onUpdate:modelValue': (value: boolean) => row.toggleSelected(!!value),
    'ariaLabel': 'Select row',
  }),
  enableSorting: false,
  enableHiding: false,
}
```

### Example 6: Actions Column with Dropdown

```typescript
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal } from 'lucide-vue-next'

const actionsColumn: ColumnDef<Payment> = {
  id: 'actions',
  enableHiding: false,
  cell: ({ row }) => {
    const payment = row.original

    return h('div', { class: 'relative' },
      h(DropdownMenu, {}, {
        default: () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0' }, () =>
              h(MoreHorizontal, { class: 'h-4 w-4' }),
            ),
          ),
          h(DropdownMenuContent, { align: 'end' }, () => [
            h(DropdownMenuLabel, {}, () => 'Actions'),
            h(DropdownMenuItem, {
              onClick: () => navigator.clipboard.writeText(payment.id),
            }, () => 'Copy payment ID'),
            h(DropdownMenuSeparator),
            h(DropdownMenuItem, {}, () => 'View details'),
          ]),
        ],
      }),
    )
  },
}
```

### Complete columns.ts File

```typescript
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowUpDown } from 'lucide-vue-next'

export interface Payment {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'success' | 'failed'
  email: string
}

export const columns: ColumnDef<Payment>[] = [
  {
    id: 'select',
    header: ({ table }) => h(Checkbox, {
      'modelValue': table.getIsAllPageRowsSelected(),
      'onUpdate:modelValue': (value: boolean) => table.toggleAllPageRowsSelected(!!value),
      'ariaLabel': 'Select all',
    }),
    cell: ({ row }) => h(Checkbox, {
      'modelValue': row.getIsSelected(),
      'onUpdate:modelValue': (value: boolean) => row.toggleSelected(!!value),
      'ariaLabel': 'Select row',
    }),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => h('div', { class: 'capitalize' }, row.getValue('status')),
  },
  {
    accessorKey: 'email',
    header: ({ column }) => {
      return h(Button, {
        variant: 'ghost',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
      }, () => ['Email', h(ArrowUpDown, { class: 'ml-2 h-4 w-4' })])
    },
    cell: ({ row }) => h('div', { class: 'lowercase' }, row.getValue('email')),
  },
  {
    accessorKey: 'amount',
    header: () => h('div', { class: 'text-right' }, 'Amount'),
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue('amount'))
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(amount)
      return h('div', { class: 'text-right font-medium' }, formatted)
    },
  },
]
```

---

## 3. Table Setup (useVueTable)

### useVueTable Options

| Option | Type | Required | Description |
|---|---|---|---|
| `data` | `TData[]` | Yes | Array of row data. Use getter syntax (`get data() { return props.data }`) for reactivity. |
| `columns` | `ColumnDef<TData, TValue>[]` | Yes | Array of column definitions. Use getter syntax for reactivity. |
| `getCoreRowModel` | `() => CoreRowModel` | Yes | Always required. Call `getCoreRowModel()` (with parentheses -- it returns a factory). |
| `getPaginationRowModel` | `() => PaginationRowModel` | No | Enables client-side pagination. |
| `getSortedRowModel` | `() => SortedRowModel` | No | Enables client-side sorting. |
| `getFilteredRowModel` | `() => FilteredRowModel` | No | Enables client-side filtering. |
| `getExpandedRowModel` | `() => ExpandedRowModel` | No | Enables row expansion. |
| `onSortingChange` | `OnChangeFn<SortingState>` | No | Callback when sorting changes. Wire to `valueUpdater`. |
| `onColumnFiltersChange` | `OnChangeFn<ColumnFiltersState>` | No | Callback when column filters change. Wire to `valueUpdater`. |
| `onColumnVisibilityChange` | `OnChangeFn<VisibilityState>` | No | Callback when column visibility changes. Wire to `valueUpdater`. |
| `onRowSelectionChange` | `OnChangeFn<RowSelectionState>` | No | Callback when row selection changes. Wire to `valueUpdater`. |
| `onExpandedChange` | `OnChangeFn<ExpandedState>` | No | Callback when expanded state changes. Wire to `valueUpdater`. |
| `onPaginationChange` | `OnChangeFn<PaginationState>` | No | Callback when pagination state changes. |
| `onGlobalFilterChange` | `OnChangeFn<string>` | No | Callback when global filter changes. |
| `state` | `Partial<TableState>` | No | Controlled state object. Each property must use getter syntax for reactivity. |
| `enableRowSelection` | `boolean \| ((row: Row) => boolean)` | No | Enable row selection. Default: `false`. Pass a function for conditional selection. |
| `enableMultiRowSelection` | `boolean` | No | Allow multi-row selection. Default: `true` when `enableRowSelection` is `true`. |
| `enableSorting` | `boolean` | No | Global sorting toggle. Default: `true`. |
| `enableFilters` | `boolean` | No | Global filter toggle. Default: `true`. |
| `enableColumnFilters` | `boolean` | No | Enable per-column filters. Default: `true`. |
| `enableGlobalFilter` | `boolean` | No | Enable global (cross-column) filter. Default: `false`. |
| `globalFilterFn` | `FilterFn \| string` | No | Filter function for global filtering. |
| `manualSorting` | `boolean` | No | Disable client sorting; use for server-side sorting. Default: `false`. |
| `manualFiltering` | `boolean` | No | Disable client filtering; use for server-side filtering. Default: `false`. |
| `manualPagination` | `boolean` | No | Disable client pagination; use for server-side pagination. Default: `false`. |
| `pageCount` | `number` | No | Total page count for manual pagination. |
| `rowCount` | `number` | No | Total row count for manual pagination. |

### State Management Pattern

Every feature follows the same pattern: a `ref` for state, a `valueUpdater` callback for changes, and a getter in `state`.

```vue
<script setup lang="ts" generic="TData, TValue">
import type {
  ColumnDef, ColumnFiltersState, SortingState,
  VisibilityState, ExpandedState,
} from '@tanstack/vue-table'
import {
  getCoreRowModel, getPaginationRowModel,
  getSortedRowModel, getFilteredRowModel,
  getExpandedRowModel, useVueTable,
} from '@tanstack/vue-table'
import { valueUpdater } from '@/lib/utils'
import { ref } from 'vue'

const props = defineProps<{
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}>()

// 1. Declare reactive state for each feature
const sorting = ref<SortingState>([])
const columnFilters = ref<ColumnFiltersState>([])
const columnVisibility = ref<VisibilityState>({})
const rowSelection = ref({})
const expanded = ref<ExpandedState>({})

// 2. Pass state + handlers to useVueTable
const table = useVueTable({
  get data() { return props.data },
  get columns() { return props.columns },

  // Row models (enable features)
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getExpandedRowModel: getExpandedRowModel(),

  // State change handlers
  onSortingChange: updaterOrValue => valueUpdater(updaterOrValue, sorting),
  onColumnFiltersChange: updaterOrValue => valueUpdater(updaterOrValue, columnFilters),
  onColumnVisibilityChange: updaterOrValue => valueUpdater(updaterOrValue, columnVisibility),
  onRowSelectionChange: updaterOrValue => valueUpdater(updaterOrValue, rowSelection),
  onExpandedChange: updaterOrValue => valueUpdater(updaterOrValue, expanded),

  // Controlled state -- MUST use getter syntax for Vue reactivity
  state: {
    get sorting() { return sorting.value },
    get columnFilters() { return columnFilters.value },
    get columnVisibility() { return columnVisibility.value },
    get rowSelection() { return rowSelection.value },
    get expanded() { return expanded.value },
  },
})
</script>
```

**Incorrect -- using plain object values (not reactive):**
```typescript
// WRONG: state values will never update in the table
state: {
  sorting: sorting.value,           // captured once, never updates
  columnFilters: columnFilters.value,
},
```

**Correct -- using getter syntax:**
```typescript
// RIGHT: getters re-evaluate on each access
state: {
  get sorting() { return sorting.value },
  get columnFilters() { return columnFilters.value },
},
```

**Incorrect -- using `ref()` directly in data/columns:**
```typescript
// WRONG: not reactive, table won't update when props change
const table = useVueTable({
  data: props.data,
  columns: props.columns,
  // ...
})
```

**Correct -- using getter syntax for data/columns:**
```typescript
// RIGHT: re-evaluates when props change
const table = useVueTable({
  get data() { return props.data },
  get columns() { return props.columns },
  // ...
})
```

---
