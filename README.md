# The starter kit

What stack is this?

- UI: [shadcn/ui](https://ui.shadcn.com/) components
- Framework: [TanStack Start](https://tanstack.com/start)
- API: React Query ([@tanstack/react-query](https://tanstack.com/query)) + Axios
- Forms: [TanStack Forms](https://tanstack.com/forms)

## Sidebar

The sidebar implementation is in [`src/components/app-sidebar.tsx`](./src/components/app-sidebar.tsx).  
It uses the following structure/components:

- `<Sidebar>` (collapsible, "offcanvas" mode)
- `<SidebarHeader>`, `<SidebarContent>`, `<SidebarFooter>`
- Menu content provided by subcomponents:
  - `<NavMain>`: Main navigation items
  - `<NavDocuments>`: Document-specific links
  - `<NavSecondary>`: Secondary/action items
  - `<NavUser>`: Current user profile (avatar and dropdown)

All sidebar navigation/icon data is statically defined in the `data` object inside the component file.
