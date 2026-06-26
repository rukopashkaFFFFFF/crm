"use client"

import { useState, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { format, startOfWeek, endOfWeek, addDays, addWeeks, subWeeks, eachDayOfInterval } from "date-fns"
import { toast } from "sonner"
import { ChevronLeft, ChevronRight, CalendarDays, List, Plus, Loader2 } from "lucide-react"

import { logTime } from "@/lib/actions/tasks"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from "@/components/ui/tabs"

type Entry = any
type User = { id: string; name: string | null }
type Task = { id: string; title: string }

interface Props { entries: Entry[]; users: User[]; tasks: Task[]; currentUserId: string }

export function TimePageClient({ entries, users, tasks, currentUserId }: Props) {
  const router = useRouter()
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [view, setView] = useState<"week" | "list">("week")
  const [filterProject, setFilterProject] = useState("")
  const [filterBillable, setFilterBillable] = useState("")
  const [quickTaskId, setQuickTaskId] = useState("")
  const [quickHours, setQuickHours] = useState("")
  const [quickDesc, setQuickDesc] = useState("")
  const [quickBillable, setQuickBillable] = useState("true")
  const [saving, setSaving] = useState(false)

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const weekEntries = useMemo(() => {
    return entries.filter((e: Entry) => {
      const d = new Date(e.date)
      return d >= weekStart && d <= weekEnd
    })
  }, [entries, weekStart, weekEnd])

  const filteredEntries = useMemo(() => {
    let list = entries
    if (filterProject) list = list.filter((e: Entry) => e.task?.projectId === filterProject)
    if (filterBillable === "billable") list = list.filter((e: Entry) => e.billable)
    if (filterBillable === "non-billable") list = list.filter((e: Entry) => !e.billable)
    return list
  }, [entries, filterProject, filterBillable])

  const dayTotal = useMemo(() => {
    const map: Record<string, number> = {}
    days.forEach((d) => map[format(d, "yyyy-MM-dd")] = 0)
    weekEntries.forEach((e: Entry) => {
      const key = format(new Date(e.date), "yyyy-MM-dd")
      if (map[key] !== undefined) map[key] += Number(e.hours)
    })
    return map
  }, [days, weekEntries])

  const weekTotal = Object.values(dayTotal).reduce((s, v) => s + v, 0)

  async function handleQuickAdd() {
    if (!quickTaskId || !quickHours) { toast.error("Fill task and hours"); return }
    setSaving(true)
    const fd = new FormData()
    fd.set("taskId", quickTaskId)
    fd.set("hours", quickHours)
    fd.set("description", quickDesc)
    fd.set("billable", quickBillable)
    fd.set("date", format(new Date(), "yyyy-MM-dd"))
    const result = await logTime(fd)
    setSaving(false)
    if (result.error) { toast.error("Failed"); return }
    toast.success("Time logged")
    setQuickHours(""); setQuickDesc("")
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Time Tracking</h1>
        <Sheet>
          <SheetTrigger><Button><Plus className="mr-2 h-4 w-4" />Log Time</Button></SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Log Time</SheetTitle><SheetDescription>Quick add a time entry</SheetDescription></SheetHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Task</Label>
                <Select onValueChange={(v: any) => setQuickTaskId(v || "")}>
                  <SelectTrigger><SelectValue placeholder="Select task" /></SelectTrigger>
                  <SelectContent>{tasks.map((t: Task) => (<SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Hours</Label>
                <Input type="number" step="0.25" min="0.25" value={quickHours} onChange={(e) => setQuickHours(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={quickDesc} onChange={(e) => setQuickDesc(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Billable</Label>
                <Select value={quickBillable} onValueChange={(v: any) => setQuickBillable(v || "true")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Billable</SelectItem>
                    <SelectItem value="false">Non-billable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleQuickAdd} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Log Time
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex items-center gap-2">
        <Tabs value={view} onValueChange={(v: any) => setView(v)}>
          <TabsList>
            <TabsTrigger value="week"><CalendarDays className="mr-2 h-4 w-4" />Week</TabsTrigger>
            <TabsTrigger value="list"><List className="mr-2 h-4 w-4" />List</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === "week" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p className="text-sm font-medium">
              {format(weekStart, "MMM d")} — {format(weekEnd, "MMM d, yyyy")}
              <span className="text-muted-foreground ml-2">({weekTotal.toFixed(1)}h)</span>
            </p>
            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd")
              const dayEntries = weekEntries.filter((e: Entry) => format(new Date(e.date), "yyyy-MM-dd") === key)
              const isToday = format(day, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
              return (
                <Card key={key} className={isToday ? "ring-2 ring-primary" : ""}>
                  <CardContent className="p-3 space-y-1">
                    <p className="text-xs font-medium text-center">{format(day, "EEE")}</p>
                    <p className="text-xs text-center text-muted-foreground">{format(day, "MMM d")}</p>
                    <p className="text-sm font-bold text-center">{dayTotal[key]?.toFixed(1) || "0"}h</p>
                    <div className="space-y-1 mt-1">
                      {dayEntries.slice(0, 3).map((e: Entry) => (
                        <div key={e.id} className="text-[10px] bg-muted rounded px-1 py-0.5 truncate">
                          {e.task?.title || "Unknown"} — {Number(e.hours).toFixed(1)}h
                        </div>
                      ))}
                      {dayEntries.length > 3 && (
                        <p className="text-[10px] text-muted-foreground text-center">+{dayEntries.length - 3} more</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {view === "list" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Select value={filterProject} onValueChange={(v: any) => setFilterProject(v || "")}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="All projects" /></SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">All</SelectItem>
                {users.map((u) => (<SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>))}
              </SelectContent>
            </Select>
            <Select value={filterBillable} onValueChange={(v: any) => setFilterBillable(v || "")}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="All entries" /></SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">All</SelectItem>
                <SelectItem value="billable">Billable</SelectItem>
                <SelectItem value="non-billable">Non-billable</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Task</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No entries</TableCell></TableRow>
                )}
                {filteredEntries.map((e: Entry) => (
                  <TableRow key={e.id}>
                    <TableCell className="text-sm">{format(new Date(e.date), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-sm">{e.task?.title || "—"}</TableCell>
                    <TableCell className="text-sm font-medium">{Number(e.hours).toFixed(1)}h</TableCell>
                    <TableCell><Badge variant={e.billable ? "default" : "outline"}>{e.billable ? "Billable" : "Non-billable"}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.description || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  )
}
