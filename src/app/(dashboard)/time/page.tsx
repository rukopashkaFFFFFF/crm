import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { TimePageClient } from "@/components/crm/time/time-page-client"

export const metadata: Metadata = { title: "Time | CRM" }

export default async function TimePage() {
  const session = await auth()
  if (!session) redirect("/login")

  const entries = await db.timeEntry.findMany({
    where: { userId: session.user.id },
    include: { task: { select: { id: true, title: true, projectId: true, project: { select: { name: true } } } } },
    orderBy: { date: "desc" },
    take: 200,
  })

  const [users, tasks] = await Promise.all([
    db.user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.task.findMany({ select: { id: true, title: true }, where: { project: { status: { not: "CANCELLED" } } }, take: 100 }),
  ])

  return (
    <TimePageClient
      entries={JSON.parse(JSON.stringify(entries))}
      users={JSON.parse(JSON.stringify(users))}
      tasks={JSON.parse(JSON.stringify(tasks))}
      currentUserId={session.user.id}
    />
  )
}
