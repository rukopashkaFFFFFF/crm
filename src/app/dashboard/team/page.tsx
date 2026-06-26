import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { TeamWorkload } from "@/components/crm/team/team-workload"

export const metadata: Metadata = { title: "Team | CRM" }

export default async function TeamPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const users = await db.user.findMany({
    where: { active: true },
    include: {
      timeEntries: {
        where: { date: { gte: monthStart, lte: monthEnd } },
        select: { id: true, hours: true, billable: true, taskId: true, date: true, description: true },
      },
      assignedTasks: {
        where: { status: { notIn: ["DONE", "CANCELLED"] } },
        select: { id: true, title: true, estimatedHours: true, priority: true, dueDate: true, projectId: true },
      },
    },
    orderBy: { name: "asc" },
  })

  const projects = await db.project.findMany({
    select: { id: true, name: true },
  })

  return (
    <TeamWorkload
      users={JSON.parse(JSON.stringify(users))}
      projects={JSON.parse(JSON.stringify(projects))}
    />
  )
}
