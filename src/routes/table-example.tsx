import { DataTable } from "@/components/data-table"
import { createFileRoute, useSearch } from "@tanstack/react-router"
import { httpClient, queryKeys } from "@/api-client"
export const Route = createFileRoute("/table-example")({
  component: ExampleComponent,
})

function ExampleComponent() {
  const search = useSearch({ strict: false })
  const { globalFilter = "" } = search as any
  return (
    <div className="p-4">
      <DataTable
        queryKey={queryKeys.example(globalFilter)}
        queryFn={() => {
          return httpClient.get(
            `https://jsonplaceholder.typicode.com/todos?title_like=${globalFilter}`,
            {
              params: { _limit: 10 },
            }
          )
        }}
        columns={[
          { accessorKey: "title", header: "Title" },
          { accessorKey: "completed", header: "Completed" },
          { accessorKey: "id", header: "ID" },
          { accessorKey: "userId", header: "User ID" },
        ]}
      />
    </div>
  )
}
