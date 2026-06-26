"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createMilestoneSchema } from "@/lib/validations"
import { canAccess } from "@/lib/permissions"
import { logActivity } from "./activity"

export async function createMilestone(formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "projects", "manage")) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData)
  const parsed = createMilestoneSchema.safeParse({
    ...raw, dueDate: raw.dueDate || null,
  })
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const milestone = await db.milestone.create({ data: parsed.data })

  await logActivity({
    type: "MILESTONE_CREATED", description: `Created milestone: ${milestone.title}`,
    userId: session.user.id, projectId: milestone.projectId,
  })

  revalidatePath(`/dashboard/projects/${milestone.projectId}`)
  return { data: milestone }
}

export async function deleteMilestone(milestoneId: string) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "projects", "manage")) return { error: "Unauthorized" }

  const m = await db.milestone.findUnique({ where: { id: milestoneId }, select: { projectId: true } })
  await db.milestone.delete({ where: { id: milestoneId } })

  if (m) revalidatePath(`/dashboard/projects/${m.projectId}`)
  return { success: true }
}
