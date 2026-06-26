"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createLeadSchema, updateLeadSchema } from "@/lib/validations"
import { canAccess } from "@/lib/permissions"
import { logActivity } from "./activity"

export async function createLead(formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "leads", "manage")) {
    return { error: "Unauthorized" }
  }

  const raw = Object.fromEntries(formData)
  const parsed = createLeadSchema.safeParse({
    ...raw,
    value: raw.value || "0",
    probability: raw.probability || "0",
    expectedCloseDate: raw.expectedCloseDate || null,
    lostReason: raw.lostReason || null,
  })

  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const lead = await db.lead.create({
    data: parsed.data,
  })

  await logActivity({
    type: "LEAD_CREATED",
    description: `Created lead for client`,
    userId: session.user.id,
    clientId: lead.clientId,
  })

  revalidatePath("/dashboard/leads")
  revalidatePath("/dashboard/clients")
  return { data: lead }
}

export async function updateLead(leadId: string, formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "leads", "manage")) {
    return { error: "Unauthorized" }
  }

  const raw = Object.fromEntries(formData)
  const parsed = updateLeadSchema.safeParse({
    ...raw,
    value: raw.value || "0",
    probability: raw.probability || "0",
    expectedCloseDate: raw.expectedCloseDate || null,
    lostReason: raw.lostReason || null,
  })

  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const lead = await db.lead.update({
    where: { id: leadId },
    data: parsed.data,
  })

  await logActivity({
    type: "LEAD_UPDATED",
    description: `Updated lead`,
    userId: session.user.id,
    clientId: lead.clientId,
  })

  revalidatePath("/dashboard/leads")
  revalidatePath("/dashboard/clients")
  return { data: lead }
}

export async function moveLeadStage(leadId: string, stage: string, lostReason?: string | null) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "leads", "manage")) {
    return { error: "Unauthorized" }
  }

  const lead = await db.lead.update({
    where: { id: leadId },
    data: {
      stage: stage as any,
      ...(stage === "LOST" ? { lostReason: lostReason || null } : {}),
    },
  })

  await logActivity({
    type: "LEAD_UPDATED",
    description: `Moved lead to ${stage}`,
    userId: session.user.id,
    clientId: lead.clientId,
    metadata: { stage, lostReason },
  })

  revalidatePath("/dashboard/leads")
  revalidatePath("/dashboard/clients")
  return { data: lead }
}
