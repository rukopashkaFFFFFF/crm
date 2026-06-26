"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"

export async function getNotifications() {
  const session = await auth()
  if (!session) return []

  const notifications = await db.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  })

  return JSON.parse(JSON.stringify(notifications))
}

export async function markNotificationRead(notificationId: string) {
  const session = await auth()
  if (!session) return

  await db.notification.update({
    where: { id: notificationId, userId: session.user.id },
    data: { read: true },
  })

  revalidatePath("/dashboard")
}

export async function markAllNotificationsRead() {
  const session = await auth()
  if (!session) return

  await db.notification.updateMany({
    where: { userId: session.user.id, read: false },
    data: { read: true },
  })

  revalidatePath("/dashboard")
}

export async function getUnreadCount() {
  const session = await auth()
  if (!session) return 0

  const count = await db.notification.count({
    where: { userId: session.user.id, read: false },
  })

  return count
}
