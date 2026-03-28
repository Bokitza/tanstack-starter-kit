import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { AppSidebar } from "@/components/app-sidebar"

export const Route = createFileRoute("/")({ component: App })



function App() {
  return (
    <main>
    </main>
  )
}
