"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createTaskSchema, updateTaskSchema, logTimeSchema } from "@/lib/validations"
import { canAccess } from "@/lib/permissions"
import { logActivity } from "./activity"

export async function createTask(formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "tasks", "manage")) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData)
  const parsed = createTaskSchema.safeParse({
    ...raw,
    estimatedHours: raw.estimatedHours || "0",
    startDate: raw.startDate || null,
    dueDate: raw.dueDate || null,
    assigneeId: raw.assigneeId || null,
    parentTaskId: raw.parentTaskId || null,
  })
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const task = await db.task.create({ data: parsed.data })

  await logActivity({
    type: "TASK_CREATED", description: `Created task: ${task.title}`,
    userId: session.user.id, projectId: task.projectId, taskId: task.id,
  })

  revalidatePath(`/dashboard/projects/${task.projectId}`)
  return { data: task }
}

export async function updateTask(taskId: string, formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "tasks", "manage")) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData)
  const parsed = updateTaskSchema.safeParse({
    ...raw,
    estimatedHours: raw.estimatedHours || "0",
    startDate: raw.startDate || null,
    dueDate: raw.dueDate || null,
    assigneeId: raw.assigneeId || null,
    parentTaskId: raw.parentTaskId || null,
  })
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const updateData: any = { ...parsed.data }
  if (parsed.data.status === "DONE") updateData.completedAt = new Date()
  if (parsed.data.status && parsed.data.status !== "DONE") updateData.completedAt = null

  const task = await db.task.update({ where: { id: taskId }, data: updateData })

  await logActivity({
    type: "TASK_UPDATED", description: `Updated task: ${task.title}`,
    userId: session.user.id, projectId: task.projectId, taskId: task.id,
  })

  revalidatePath(`/dashboard/projects/${task.projectId}`)
  return { data: task }
}

export async function moveTask(taskId: string, status: string, position?: number) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "tasks", "manage")) return { error: "Unauthorized" }

  const updateData: any = { status: status as any }
  if (position !== undefined) updateData.position = position
  if (status === "DONE") updateData.completedAt = new Date()
  if (status !== "DONE") updateData.completedAt = null

  const task = await db.task.update({ where: { id: taskId }, data: updateData })

  await logActivity({
    type: "TASK_MOVED", description: `Moved task "${task.title}" to ${status}`,
    userId: session.user.id, projectId: task.projectId, taskId: task.id,
    metadata: { status },
  })

  revalidatePath(`/dashboard/projects/${task.projectId}`)
  return { data: task }
}

export async function deleteTask(taskId: string) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "tasks", "manage")) return { error: "Unauthorized" }

  const task = await db.task.findUnique({ where: { id: taskId }, select: { projectId: true, title: true } })
  if (!task) return { error: "Task not found" }

  await db.task.delete({ where: { id: taskId } })

  await logActivity({
    type: "TASK_DELETED", description: `Deleted task: ${task.title}`,
    userId: session.user.id, projectId: task.projectId,
  })

  revalidatePath(`/dashboard/projects/${task.projectId}`)
  return { success: true }
}

export async function logTime(formData: FormData) {
  const session = await auth()
  if (!session) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData)
  const parsed = logTimeSchema.safeParse({
    ...raw, hours: raw.hours || "0", date: raw.date || new Date().toISOString().split("T")[0],
  })
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const entryDate = parsed.data.date ? new Date(parsed.data.date) : new Date()

  const entry = await db.timeEntry.create({
      data: { ...parsed.data, userId: session.user.id, date: entryDate },
  })

  const task = await db.task.findUnique({ where: { id: entry.taskId }, select: { projectId: true } })

  if (task) {
    await logActivity({
      type: "TIME_LOGGED", description: `Logged ${parsed.data.hours}h on task`,
      userId: session.user.id, projectId: task.projectId, taskId: entry.taskId,
    })
    revalidatePath(`/dashboard/projects/${task.projectId}`)
  }

  return { data: entry }
}
