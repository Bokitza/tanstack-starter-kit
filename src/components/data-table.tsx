import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useQuery } from "@tanstack/react-query"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ArrowUpIcon, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { useNavigate, useSearch } from "@tanstack/react-router"
import { useEffect, useState } from "react"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type Payment = {
  id: string
  amount: number
  status: "pending" | "processing" | "success" | "failed"
  email: string
}

export const demoColumns: ColumnDef<Payment>[] = [
  {
    id: "actions",
    enableSorting: false,
    cell: ({ row }) => {
      const payment = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(payment.id)}
            >
              Copy payment ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>View customer</DropdownMenuItem>
            <DropdownMenuItem>View payment details</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)

      return <div className="text-right font-medium">{formatted}</div>
    },
  },
]

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  queryKey: string[]
  queryFn: () => Promise<{ data: TData[]; totalCount: number }>
  //this is the total count of the data from the server
}

export function DataTable<TData, TValue>({
  queryKey,
  queryFn,
  columns,
}: DataTableProps<TData, TValue>) {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  })

  const search = useSearch({ strict: false }) // works on any route
  const navigate = useNavigate()
  const setSearch = (patch: Record<string, unknown>) =>
    navigate({ search: (prev: any) => ({ ...prev, ...patch }) })

  const {
    page = 0,
    pageSize = 50,
    globalFilter = "",
    sorting: sortingFromSearch = [],
  } = search as {
    page?: number
    pageSize?: number
    globalFilter?: string
    sorting?: SortingState
  }

  const sorting: SortingState = sortingFromSearch ?? []

  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn,
  })

  const table = useReactTable({
    data: data?.data || [],
    state: {
      pagination,
      sorting,
    },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater
      setSearch({ sorting: next })
    },
    columns,
    pageCount: Math.ceil((data?.totalCount ?? 0) / pagination.pageSize), // total from server
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true, // 🔑 disables client-side pagination
    getPaginationRowModel: getPaginationRowModel(),
  })

  useEffect(() => {
    //this controls the pagination via URL
    table.setPageIndex(page)
    table.setPageSize(pageSize)
    table.setGlobalFilter(globalFilter)
  }, [search])

  const [filter, setFilter] = useState("")
  return (
    <div className="overflow-hidden rounded-md border">
      <div className="flex items-center gap-2 p-4">
        <Input
          placeholder="Filter"
          onInput={(event) => {
            setFilter(event.target.value)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              setSearch({ globalFilter: filter })
            }
          }}
          className="max-w-sm"
        />
        <Button
          size="sm"
          onClick={() => {
            setSearch({ globalFilter: filter })
          }}
        >
          Search
        </Button>
      </div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort()
                const sorted = header.column.getIsSorted()

                return (
                  <TableHead key={header.id}>
                    <span
                      className={cn(
                        "flex items-center gap-2",
                        canSort && "cursor-pointer select-none"
                      )}
                      onClick={
                        canSort
                          ? () => header.column.toggleSorting()
                          : undefined
                      }
                      onKeyDown={
                        canSort
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault()
                                header.column.toggleSorting()
                              }
                            }
                          : undefined
                      }
                      role={canSort ? "button" : undefined}
                      tabIndex={canSort ? 0 : undefined}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      {canSort ? (
                        <ArrowUpIcon
                          aria-hidden
                          className={cn(
                            "h-3 w-3 shrink-0 transition-transform duration-200",
                            sorted === "desc" && "rotate-180",
                            !sorted && "text-muted-foreground opacity-50"
                          )}
                        />
                      ) : null}
                    </span>
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {pagination && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch({ page: page - 1 })
            }}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch({ page: page + 1 })
            }}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

async function getData(): Promise<Payment[]> {
  // Fetch data from your API here.
  return [
    {
      id: "728ed52f",
      amount: 100,
      status: "pending",
      email: "m@example.com",
    },
    // ...
  ]
}

export default async function DemoPage() {
  const data = await getData()

  return (
    <div className="container mx-auto py-10">
      <DataTable pagination={true} columns={demoColumns} data={data} />
    </div>
  )
}
