---
title: "DataTable Features"
description: "TanStack table features — sorting (SortingState, 7 column methods), filtering (per-column + global + custom), pagination (12 API methods, page size selector), column visibility (DropdownMenuCheckboxItem toggle), row selection (checkbox column, conditional), row expansion."
tags: [data-table, sorting, filtering, pagination, visibility, row-selection, expansion]
---

## 4. Features

### Sorting

**Types:** `SortingState` is `Array<{ id: string; desc: boolean }>`.

**Required imports:**
```typescript
import type { SortingState } from '@tanstack/vue-table'
import { getSortedRowModel } from '@tanstack/vue-table'
```

**Setup:**
```typescript
const sorting = ref<SortingState>([])

const table = useVueTable({
  // ...
  getSortedRowModel: getSortedRowModel(),
  onSortingChange: updaterOrValue => valueUpdater(updaterOrValue, sorting),
  state: {
    get sorting() { return sorting.value },
  },
})
```

**Column API for sorting:**

| Method / Property | Type | Description |
|---|---|---|
| `column.toggleSorting(desc?, isMulti?)` | `(desc?: boolean, isMulti?: boolean) => void` | Toggle sorting. Pass `true` for descending, `false` for ascending. `isMulti` enables multi-column sort. |
| `column.getIsSorted()` | `() => false \| 'asc' \| 'desc'` | Current sort direction, or `false` if not sorted. |
| `column.clearSorting()` | `() => void` | Remove sorting from this column. |
| `column.getCanSort()` | `() => boolean` | Whether column is sortable. |
| `column.getSortIndex()` | `() => number` | Index in multi-sort order (-1 if not sorted). |
| `column.getAutoSortDir()` | `() => 'asc' \| 'desc'` | Automatic sort direction based on data type. |
| `column.getAutoSortingFn()` | `() => SortingFn` | Auto-detected sorting function. |

**Sortable header pattern:**
```typescript
{
  accessorKey: 'email',
  header: ({ column }) => {
    return h(Button, {
      variant: 'ghost',
      onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
    }, () => ['Email', h(ArrowUpDown, { class: 'ml-2 h-4 w-4' })])
  },
}
```

**Default sort on mount:**
```typescript
const sorting = ref<SortingState>([
  { id: 'createdAt', desc: true },
])
```

**Multi-column sorting:**
```typescript
// In the header click handler, pass isMulti=true
onClick: (e: MouseEvent) => column.toggleSorting(
  column.getIsSorted() === 'asc',
  e.shiftKey, // hold Shift to multi-sort
),
```

---

### Filtering

**Types:** `ColumnFiltersState` is `Array<{ id: string; value: unknown }>`.

**Required imports:**
```typescript
import type { ColumnFiltersState } from '@tanstack/vue-table'
import { getFilteredRowModel } from '@tanstack/vue-table'
```

**Setup:**
```typescript
const columnFilters = ref<ColumnFiltersState>([])

const table = useVueTable({
  // ...
  getFilteredRowModel: getFilteredRowModel(),
  onColumnFiltersChange: updaterOrValue => valueUpdater(updaterOrValue, columnFilters),
  state: {
    get columnFilters() { return columnFilters.value },
  },
})
```

**Column filter API:**

| Method / Property | Type | Description |
|---|---|---|
| `column.setFilterValue(value)` | `(value: any) => void` | Set filter value for this column. Pass `undefined` to clear. |
| `column.getFilterValue()` | `() => any` | Get current filter value. |
| `column.getCanFilter()` | `() => boolean` | Whether column supports filtering. |
| `column.getIsFiltered()` | `() => boolean` | Whether column currently has an active filter. |
| `column.getFilterFn()` | `() => FilterFn` | Get the filter function for this column. |

**Per-column filter input (template):**
```vue
<Input
  class="max-w-sm"
  placeholder="Filter emails..."
  :model-value="table.getColumn('email')?.getFilterValue() as string"
  @update:model-value="table.getColumn('email')?.setFilterValue($event)"
/>
```

**Global filter:**
```typescript
const globalFilter = ref('')

const table = useVueTable({
  // ...
  enableGlobalFilter: true,
  getFilteredRowModel: getFilteredRowModel(),
  onGlobalFilterChange: updaterOrValue => valueUpdater(updaterOrValue, globalFilter),
  state: {
    get globalFilter() { return globalFilter.value },
  },
})
```

```vue
<Input
  class="max-w-sm"
  placeholder="Search all columns..."
  :model-value="globalFilter"
  @update:model-value="globalFilter = $event"
/>
```

**Custom filter function on a column:**
```typescript
{
  accessorKey: 'status',
  header: 'Status',
  filterFn: (row, columnId, filterValue) => {
    return filterValue.includes(row.getValue(columnId))
  },
}
```

---

### Pagination

**Required imports:**
```typescript
import { getPaginationRowModel } from '@tanstack/vue-table'
```

**Setup:**
```typescript
const table = useVueTable({
  // ...
  getPaginationRowModel: getPaginationRowModel(),
})
```

**Table pagination API:**

| Method / Property | Type | Description |
|---|---|---|
| `table.previousPage()` | `() => void` | Go to previous page. |
| `table.nextPage()` | `() => void` | Go to next page. |
| `table.firstPage()` | `() => void` | Go to first page. |
| `table.lastPage()` | `() => void` | Go to last page. |
| `table.setPageIndex(index)` | `(index: number) => void` | Jump to specific page (0-based). |
| `table.setPageSize(size)` | `(size: number) => void` | Set number of rows per page. Default: 10. |
| `table.getCanPreviousPage()` | `() => boolean` | Whether there is a previous page. |
| `table.getCanNextPage()` | `() => boolean` | Whether there is a next page. |
| `table.getPageCount()` | `() => number` | Total number of pages. |
| `table.getState().pagination.pageIndex` | `number` | Current page index (0-based). |
| `table.getState().pagination.pageSize` | `number` | Current page size. |
| `table.getRowCount()` | `() => number` | Total filtered row count. |

**Pagination controls (template):**
```vue
<div class="flex items-center justify-between py-4">
  <div class="text-sm text-muted-foreground">
    Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() }}
  </div>
  <div class="flex items-center space-x-2">
    <Button
      variant="outline"
      size="sm"
      :disabled="!table.getCanPreviousPage()"
      @click="table.firstPage()"
    >
      First
    </Button>
    <Button
      variant="outline"
      size="sm"
      :disabled="!table.getCanPreviousPage()"
      @click="table.previousPage()"
    >
      Previous
    </Button>
    <Button
      variant="outline"
      size="sm"
      :disabled="!table.getCanNextPage()"
      @click="table.nextPage()"
    >
      Next
    </Button>
    <Button
      variant="outline"
      size="sm"
      :disabled="!table.getCanNextPage()"
      @click="table.lastPage()"
    >
      Last
    </Button>
  </div>
</div>
```

**Page size selector:**
```vue
<select
  :value="table.getState().pagination.pageSize"
  @change="table.setPageSize(Number(($event.target as HTMLSelectElement).value))"
>
  <option v-for="size in [10, 20, 30, 40, 50]" :key="size" :value="size">
    Show {{ size }}
  </option>
</select>
```

---

### Column Visibility

**Types:** `VisibilityState` is `Record<string, boolean>` where keys are column IDs.

**Required imports:**
```typescript
import type { VisibilityState } from '@tanstack/vue-table'
```

**Setup:**
```typescript
const columnVisibility = ref<VisibilityState>({})

const table = useVueTable({
  // ...
  onColumnVisibilityChange: updaterOrValue => valueUpdater(updaterOrValue, columnVisibility),
  state: {
    get columnVisibility() { return columnVisibility.value },
  },
})
```

**Column visibility API:**

| Method / Property | Type | Description |
|---|---|---|
| `column.getIsVisible()` | `() => boolean` | Whether column is visible. |
| `column.toggleVisibility(isVisible?)` | `(isVisible?: boolean) => void` | Toggle visibility. |
| `column.getCanHide()` | `() => boolean` | Whether column can be hidden (respects `enableHiding`). |
| `table.getAllColumns()` | `() => Column[]` | All columns (including hidden). |
| `table.getVisibleFlatColumns()` | `() => Column[]` | Only visible columns. |
| `table.toggleAllColumnsVisible(isVisible?)` | `(isVisible?: boolean) => void` | Show/hide all columns. |

**DropdownMenu toggle pattern (template):**
```vue
<DropdownMenu>
  <DropdownMenuTrigger as-child>
    <Button variant="outline" class="ml-auto">
      Columns
      <ChevronDown class="w-4 h-4 ml-2" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuCheckboxItem
      v-for="column in table.getAllColumns().filter((column) => column.getCanHide())"
      :key="column.id"
      class="capitalize"
      :modelValue="column.getIsVisible()"
      @update:modelValue="(value) => column.toggleVisibility(!!value)"
    >
      {{ column.id }}
    </DropdownMenuCheckboxItem>
  </DropdownMenuContent>
</DropdownMenu>
```

**Hiding columns by default:**
```typescript
const columnVisibility = ref<VisibilityState>({
  status: false,   // hidden on mount
  email: true,     // visible (also the default)
})
```

---

### Row Selection

**Types:** `RowSelectionState` is `Record<string, boolean>` where keys are row IDs.

**Required imports:**
```typescript
import type { RowSelectionState } from '@tanstack/vue-table'
```

**Setup:**
```typescript
const rowSelection = ref({})

const table = useVueTable({
  // ...
  enableRowSelection: true,
  onRowSelectionChange: updaterOrValue => valueUpdater(updaterOrValue, rowSelection),
  state: {
    get rowSelection() { return rowSelection.value },
  },
})
```

**Row selection API:**

| Method / Property | Type | Description |
|---|---|---|
| `row.getIsSelected()` | `() => boolean` | Whether row is selected. |
| `row.toggleSelected(value?)` | `(value?: boolean) => void` | Toggle row selection. |
| `row.getCanSelect()` | `() => boolean` | Whether row can be selected. |
| `table.getIsAllPageRowsSelected()` | `() => boolean` | Whether all rows on the current page are selected. |
| `table.getIsSomePageRowsSelected()` | `() => boolean` | Whether some (but not all) page rows are selected. |
| `table.toggleAllPageRowsSelected(value?)` | `(value?: boolean) => void` | Select/deselect all page rows. |
| `table.getIsAllRowsSelected()` | `() => boolean` | Whether all rows (across pages) are selected. |
| `table.toggleAllRowsSelected(value?)` | `(value?: boolean) => void` | Select/deselect all rows. |
| `table.getSelectedRowModel()` | `() => RowModel` | Model containing only selected rows. |
| `table.getFilteredSelectedRowModel()` | `() => RowModel` | Selected rows after filtering. |

**Checkbox column definition:**
```typescript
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
}
```

**Showing selection count (template):**
```vue
<div class="text-sm text-muted-foreground">
  {{ table.getFilteredSelectedRowModel().rows.length }} of
  {{ table.getFilteredRowModel().rows.length }} row(s) selected.
</div>
```

**Selected row highlight (template):**
```vue
<TableRow
  v-for="row in table.getRowModel().rows"
  :key="row.id"
  :data-state="row.getIsSelected() ? 'selected' : undefined"
>
```

**Conditional row selection:**
```typescript
const table = useVueTable({
  // ...
  enableRowSelection: (row) => row.original.status !== 'locked',
})
```

---

### Row Expansion

**Types:** `ExpandedState` is `true | Record<string, boolean>`. Use `true` to expand all rows.

**Required imports:**
```typescript
import type { ExpandedState } from '@tanstack/vue-table'
import { getExpandedRowModel } from '@tanstack/vue-table'
```

**Setup:**
```typescript
const expanded = ref<ExpandedState>({})

const table = useVueTable({
  // ...
  getExpandedRowModel: getExpandedRowModel(),
  onExpandedChange: updaterOrValue => valueUpdater(updaterOrValue, expanded),
  state: {
    get expanded() { return expanded.value },
  },
})
```

**Expanded row rendering (template):**
```vue
<template v-for="row in table.getRowModel().rows" :key="row.id">
  <TableRow :data-state="row.getIsSelected() ? 'selected' : undefined">
    <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
      <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
    </TableCell>
  </TableRow>
  <TableRow v-if="row.getIsExpanded()">
    <TableCell :colspan="row.getAllCells().length">
      {{ JSON.stringify(row.original) }}
    </TableCell>
  </TableRow>
</template>
```

**Toggle expand button in a column:**
```typescript
{
  id: 'expand',
  header: () => null,
  cell: ({ row }) => {
    return h(Button, {
      variant: 'ghost',
      size: 'sm',
      onClick: () => row.toggleExpanded(),
    }, () => row.getIsExpanded() ? 'Collapse' : 'Expand')
  },
}
```

---
