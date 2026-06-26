"use server"

import { db } from "@/lib/db"

interface LogActivityInput {
  type: string
  description: string
  userId: string
  clientId?: string
  projectId?: string
  taskId?: string
  metadata?: Record<string, unknown>
}

export async function logActivity(input: LogActivityInput) {
  await db.activity.create({
    data: {
      type: input.type,
      description: input.description,
      userId: input.userId,
      clientId: input.clientId || null,
      projectId: input.projectId || null,
      taskId: input.taskId || null,
      metadata: (input.metadata ?? {}) as any,
    },
  })
}
