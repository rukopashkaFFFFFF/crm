"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2, Plus } from "lucide-react"

import { createProjectSchema } from "@/lib/validations"
import { createProject } from "@/lib/actions/projects"
import type { z } from "zod"
type Schema = z.infer<typeof createProjectSchema>

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"

type Client = { id: string; name: string }
type User = { id: string; name: string | null }

interface Props { clients: Client[]; users: User[]; onCreated: () => void }

export function AddProjectDialog({ clients, users, onCreated }: Props) {
  const [open, setOpen] = useState(false)
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<Schema>({
    resolver: zodResolver(createProjectSchema) as any,
    defaultValues: { status: "PLANNING", budget: 0 } as any,
  })

  async function onSubmit(data: Schema) {
    const fd = new FormData()
    Object.entries(data as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== null && v !== undefined) fd.set(k, String(v))
    })
    const result = await createProject(fd)
    if (result.error) { toast.error("Failed to create project"); return }
    toast.success("Project created")
    reset(); setOpen(false); onCreated()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger><Button><Plus className="mr-2 h-4 w-4" /> New Project</Button></DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>New Project</DialogTitle><DialogDescription>Create a new project</DialogDescription></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <Select onValueChange={(v) => setValue("clientId" as any, v)}>
              <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
              <SelectContent>{clients.map((c) => (<SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>))}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register("name")} placeholder="Project name" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register("description")} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue="PLANNING" onValueChange={(v) => setValue("status" as any, v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["PLANNING", "IN_PROGRESS", "REVIEW", "COMPLETED", "ON_HOLD", "CANCELLED"].map((s) => (<SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget">Budget</Label>
              <Input id="budget" type="number" {...register("budget")} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input id="startDate" type="date" {...register("startDate")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" type="date" {...register("endDate")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Project Manager</Label>
            <Select onValueChange={(v) => setValue("pmId" as any, v === "none" ? null : v)}>
              <SelectTrigger><SelectValue placeholder="Select PM" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {users.map((u) => (<SelectItem key={u.id} value={u.id}>{u.name || u.id}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
