"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { toast } from "sonner"
import { Plus, GanttChart, List, Columns3, ExternalLink, DollarSign } from "lucide-react"

import { updateProject } from "@/lib/actions/projects"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BoardView } from "./board/board-view"
import { ListView } from "./list/list-view"
import { TimelineView } from "./timeline/timeline-view"
import { TaskDetailPanel } from "./task-detail/task-detail-panel"
import { ProjectFinanceTab } from "./finance/project-finance-tab"

type Project = any
type User = { id: string; name: string | null; image: string | null }

function getInitials(name?: string | null) {
  if (!name) return "?"
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
}

const statusColors: Record<string, string> = {
  PLANNING: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  IN_PROGRESS: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  REVIEW: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  COMPLETED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  ON_HOLD: "bg-zinc-100 text-zinc-800",
  CANCELLED: "bg-red-100 text-red-800",
}

interface Props { project: Project; users: User[] }

export function ProjectWorkspace({ project, users }: Props) {
  const router = useRouter()
  const [view, setView] = useState("board")
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [showAddTask, setShowAddTask] = useState(false)

  const handleStatusChange = useCallback(async (status: string) => {
    const fd = new FormData(); fd.set("status", status)
    const result = await updateProject(project.id, fd)
    if (result.error) { toast.error("Failed to update status"); return }
    toast.success("Status updated"); router.refresh()
  }, [project.id, router])

  const budgetUsed = project.budget > 0 ? Math.round((Number(project.spent) / Number(project.budget)) * 100) : 0
  const totalTasks = project.tasks.length
  const doneTasks = project.tasks.filter((t: any) => t.status === "DONE").length
  const totalHours = project.tasks.reduce((sum: number, t: any) =>
    sum + (t.timeEntries || []).reduce((s: number, e: any) => s + Number(e.hours), 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[project.status] || ""}`}>
              {project.status.replace("_", " ")}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Client: <a href={`/dashboard/clients/${project.client.id}`} className="font-medium hover:underline">{project.client.name}</a></span>
            {project.pm && (
              <div className="flex items-center gap-1.5">
                <Avatar className="h-5 w-5"><AvatarFallback className="text-[9px]">{getInitials(project.pm.name)}</AvatarFallback></Avatar>
                <span>{project.pm.name}</span>
              </div>
            )}
            <Select defaultValue={project.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="h-7 text-xs w-[130px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["PLANNING", "IN_PROGRESS", "REVIEW", "COMPLETED", "ON_HOLD", "CANCELLED"].map((s) => (
                  <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <PortalLinkButton projectId={project.id} clientName={project.client.name} />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Progress</p><p className="text-lg font-bold">{totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0}%</p></div>
        <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Tasks</p><p className="text-lg font-bold">{doneTasks}/{totalTasks}</p></div>
        <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Budget</p><p className="text-lg font-bold">{budgetUsed}%</p></div>
        <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Hours Logged</p><p className="text-lg font-bold">{totalHours.toFixed(1)}</p></div>
      </div>

      <div className="flex items-center justify-between border-b pb-2">
        <Tabs value={view} onValueChange={setView}>
          <TabsList>
            <TabsTrigger value="board"><Columns3 className="mr-2 h-4 w-4" />Board</TabsTrigger>
            <TabsTrigger value="list"><List className="mr-2 h-4 w-4" />List</TabsTrigger>
            <TabsTrigger value="timeline"><GanttChart className="mr-2 h-4 w-4" />Timeline</TabsTrigger>
            <TabsTrigger value="finance"><DollarSign className="mr-2 h-4 w-4" />Finance</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button size="sm" onClick={() => setShowAddTask(true)}><Plus className="mr-1 h-4 w-4" />Add Task</Button>
      </div>

      {view === "board" && (
        <BoardView
          tasks={project.tasks}
          projectId={project.id}
          users={users}
          onTaskClick={(t) => setSelectedTask(t)}
          onRefresh={() => router.refresh()}
        />
      )}
      {view === "list" && (
        <ListView
          tasks={project.tasks}
          users={users}
          milestones={project.milestones}
          onTaskClick={(t) => setSelectedTask(t)}
          onRefresh={() => router.refresh()}
        />
      )}
      {view === "timeline" && (
        <TimelineView
          tasks={project.tasks}
          milestones={project.milestones}
          users={users}
          projectStart={project.startDate}
          projectEnd={project.endDate}
        />
      )}

      <TaskDetailPanel
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        users={users}
        onUpdated={() => router.refresh()}
      />
    </div>
  )
}

function PortalLinkButton({ projectId, clientName }: { projectId: string; clientName: string }) {
  const [generating, setGenerating] = useState(false)

  async function handleGenerate() {
    setGenerating(true)
    try {
      const res = await fetch("/api/portal/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || "Failed"); return }
      toast.success("Portal link generated and sent to client")
    } catch {
      toast.error("Failed to generate portal link")
    } finally {
      setGenerating(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleGenerate} disabled={generating}>
      <ExternalLink className="mr-2 h-4 w-4" />
      {generating ? "Sending..." : "Send Portal Link"}
    </Button>
  )
}
