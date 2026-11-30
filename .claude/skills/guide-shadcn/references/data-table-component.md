---
title: "DataTable Component"
description: "Complete generic DataTable Vue SFC with TypeScript and all features integrated. FlexRender usage for headers and cells. Table sub-components (Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption, TableFooter). Static table example without TanStack."
tags: [data-table, DataTable, FlexRender, Table, TableHeader, TableBody, TableRow, TableCell]
---

## 5. Full DataTable Component

Complete generic component with all features: sorting, filtering, pagination, column visibility, and row selection.

```vue
<script setup lang="ts" generic="TData, TValue">
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
} from '@tanstack/vue-table'
import {
  FlexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useVueTable,
} from '@tanstack/vue-table'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { valueUpdater } from '@/lib/utils'
import { ChevronDown } from 'lucide-vue-next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ref } from 'vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const props = defineProps<{
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  filterColumn?: string
  filterPlaceholder?: string
}>()

const sorting = ref<SortingState>([])
const columnFilters = ref<ColumnFiltersState>([])
const columnVisibility = ref<VisibilityState>({})
const rowSelection = ref({})

const table = useVueTable({
  get data() { return props.data },
  get columns() { return props.columns },
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  onSortingChange: updaterOrValue => valueUpdater(updaterOrValue, sorting),
  onColumnFiltersChange: updaterOrValue => valueUpdater(updaterOrValue, columnFilters),
  onColumnVisibilityChange: updaterOrValue => valueUpdater(updaterOrValue, columnVisibility),
  onRowSelectionChange: updaterOrValue => valueUpdater(updaterOrValue, rowSelection),
  state: {
    get sorting() { return sorting.value },
    get columnFilters() { return columnFilters.value },
    get columnVisibility() { return columnVisibility.value },
    get rowSelection() { return rowSelection.value },
  },
})

const filterKey = props.filterColumn ?? 'email'
const filterLabel = props.filterPlaceholder ?? `Filter ${filterKey}...`
</script>

<template>
  <div>
    <!-- Toolbar: Filter + Column Visibility -->
    <div class="flex items-center py-4">
      <Input
        class="max-w-sm"
        :placeholder="filterLabel"
        :model-value="table.getColumn(filterKey)?.getFilterValue() as string"
        @update:model-value="table.getColumn(filterKey)?.setFilterValue($event)"
      />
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
    </div>

    <!-- Table -->
    <div class="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <TableHead v-for="header in headerGroup.headers" :key="header.id">
              <FlexRender
                v-if="!header.isPlaceholder"
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="table.getRowModel().rows?.length">
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
              :data-state="row.getIsSelected() ? 'selected' : undefined"
            >
              <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </TableCell>
            </TableRow>
          </template>
          <template v-else>
            <TableRow>
              <TableCell :colSpan="columns.length" class="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <!-- Footer: Selection count + Pagination -->
    <div class="flex items-center justify-between py-4">
      <div class="flex-1 text-sm text-muted-foreground">
        {{ table.getFilteredSelectedRowModel().rows.length }} of
        {{ table.getFilteredRowModel().rows.length }} row(s) selected.
      </div>
      <div class="flex items-center space-x-2">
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
      </div>
    </div>
  </div>
</template>
```

### Usage

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DataTable from '@/components/DataTable.vue'
import { columns, type Payment } from '@/components/columns'

const data = ref<Payment[]>([])

onMounted(async () => {
  // Fetch data from API or define statically
  data.value = await fetchPayments()
})
</script>

<template>
  <DataTable :columns="columns" :data="data" filter-column="email" />
</template>
```

---

## 6. Table Sub-Components

All imported from `@/components/ui/table`. Built on native HTML table elements with Tailwind styling.

### Component Props

| Component | HTML Element | Key Props | Description |
|---|---|---|---|
| `Table` | `<table>` | `class` | Root table wrapper. Applies `w-full caption-bottom text-sm`. |
| `TableHeader` | `<thead>` | `class` | Groups header rows. Applies `[&_tr]:border-b`. |
| `TableBody` | `<tbody>` | `class` | Groups body rows. Applies `[&_tr:last-child]:border-0`. |
| `TableFooter` | `<tfoot>` | `class` | Groups footer rows. Applies `border-t bg-muted/50 font-medium [&>tr]:last:border-b-0`. |
| `TableRow` | `<tr>` | `class`, `data-state` | Table row. Applies `border-b transition-colors hover:bg-muted/50`. When `data-state="selected"`, applies `bg-muted`. |
| `TableHead` | `<th>` | `class` | Header cell. Applies `h-12 px-4 text-left align-middle font-medium text-muted-foreground`. |
| `TableCell` | `<td>` | `class`, `colSpan` | Body cell. Applies `p-4 align-middle`. Use `colSpan` for spanning columns (empty states). |
| `TableCaption` | `<caption>` | `class` | Table caption. Applies `mt-4 text-sm text-muted-foreground`. Renders below the table by default. |

### FlexRender

`FlexRender` is the bridge between TanStack Table's render functions and Vue templates.

| Prop | Type | Description |
|---|---|---|
| `render` | `string \| Function \| Component` | The column definition's `header` or `cell` property. |
| `props` | `object` | Context object from `header.getContext()` or `cell.getContext()`. |

**Header rendering:**
```vue
<FlexRender
  v-if="!header.isPlaceholder"
  :render="header.column.columnDef.header"
  :props="header.getContext()"
/>
```

**Cell rendering:**
```vue
<FlexRender
  :render="cell.column.columnDef.cell"
  :props="cell.getContext()"
/>
```

**Why `v-if="!header.isPlaceholder"`:** Grouped columns create placeholder headers for alignment. Rendering them would produce empty elements or errors.

### Static Table Usage (without TanStack)

For simple tables without sorting/filtering/pagination, use the sub-components directly:

```vue
<script setup lang="ts">
import {
  Table, TableBody, TableCaption, TableCell,
  TableFooter, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'

const invoices = [
  { invoice: 'INV001', status: 'Paid', method: 'Credit Card', amount: '$250.00' },
  { invoice: 'INV002', status: 'Pending', method: 'PayPal', amount: '$150.00' },
  { invoice: 'INV003', status: 'Unpaid', method: 'Bank Transfer', amount: '$350.00' },
]
</script>

<template>
  <Table>
    <TableCaption>A list of your recent invoices.</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead class="w-[100px]">Invoice</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Method</TableHead>
        <TableHead class="text-right">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="invoice in invoices" :key="invoice.invoice">
        <TableCell class="font-medium">{{ invoice.invoice }}</TableCell>
        <TableCell>{{ invoice.status }}</TableCell>
        <TableCell>{{ invoice.method }}</TableCell>
        <TableCell class="text-right">{{ invoice.amount }}</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell colSpan="3">Total</TableCell>
        <TableCell class="text-right">$750.00</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
</template>
```
