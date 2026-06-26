"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createClientSchema, updateClientSchema, csvImportSchema } from "@/lib/validations"
import { canAccess } from "@/lib/permissions"
import { logActivity } from "./activity"

export async function createClient(formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "clients", "manage")) {
    return { error: "Unauthorized" }
  }

  const raw = Object.fromEntries(formData)
  const tags = formData.getAll("tags").filter(Boolean)
  const parsed = createClientSchema.safeParse({ ...raw, tags, assignedToId: raw.assignedToId || null })

  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const client = await db.client.create({
    data: parsed.data,
  })

  await logActivity({
    type: "CLIENT_CREATED",
    description: `Created client: ${client.name}`,
    userId: session.user.id,
    clientId: client.id,
  })

  revalidatePath("/dashboard/clients")
  return { data: client }
}

export async function updateClient(clientId: string, formData: FormData) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "clients", "manage")) {
    return { error: "Unauthorized" }
  }

  const raw = Object.fromEntries(formData)
  const tags = formData.getAll("tags").filter(Boolean)
  const parsed = updateClientSchema.safeParse({ ...raw, tags, assignedToId: raw.assignedToId || null })

  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const client = await db.client.update({
    where: { id: clientId },
    data: parsed.data,
  })

  await logActivity({
    type: "CLIENT_UPDATED",
    description: `Updated client: ${client.name}`,
    userId: session.user.id,
    clientId: client.id,
  })

  revalidatePath("/dashboard/clients")
  revalidatePath(`/dashboard/clients/${clientId}`)
  return { data: client }
}

export async function deleteClient(clientId: string) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "clients", "manage")) {
    return { error: "Unauthorized" }
  }

  await db.client.delete({ where: { id: clientId } })

  revalidatePath("/dashboard/clients")
  return { success: true }
}

export async function importClients(raw: { rows: { name: string; email?: string; phone?: string; company?: string; status?: string }[] }) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "clients", "manage")) {
    return { error: "Unauthorized" }
  }

  const parsed = csvImportSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const validStatuses = ["LEAD", "ACTIVE", "INACTIVE", "CHURNED"] as const

  const created = []
  for (const row of parsed.data.rows) {
    const status = validStatuses.includes(row.status as any) ? (row.status as any) : "LEAD"
    const client = await db.client.create({
      data: {
        name: row.name,
        email: row.email || null,
        phone: row.phone || null,
        company: row.company || null,
        status,
      },
    })
    created.push(client)
  }

  await logActivity({
    type: "CLIENT_CREATED",
    description: `Imported ${created.length} clients from CSV`,
    userId: session.user.id,
  })

  revalidatePath("/dashboard/clients")
  return { data: created }
}

export async function updateClientNotes(clientId: string, notes: string) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "clients", "manage")) {
    return { error: "Unauthorized" }
  }

  await db.client.update({
    where: { id: clientId },
    data: { notes },
  })

  await logActivity({
    type: "CLIENT_UPDATED",
    description: "Updated client notes",
    userId: session.user.id,
    clientId,
  })

  revalidatePath(`/dashboard/clients/${clientId}`)
  return { success: true }
}
