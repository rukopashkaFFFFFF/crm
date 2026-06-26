import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { cache } from "react"
import { DashboardClient } from "@/components/crm/dashboard-client"

export const metadata: Metadata = { title: "Dashboard | CRM" }

const getDashboardData = cache(async (userId: string) => {
  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const firstOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

  const [
    activeProjects, projectsLastMonth,
    revenueThisMonth, revenueLastMonth,
    overdueTasks,
    leadValueAgg, leadCountResult,
    activities,
    myTasks,
    recentClients,
    deadlines,
  ] = await Promise.all([
    db.project.count({ where: { status: "IN_PROGRESS" } }),
    db.project.count({ where: { status: "IN_PROGRESS", createdAt: { lt: firstOfMonth } } }),
    db.invoice.aggregate({ where: { paidAt: { gte: firstOfMonth }, status: "PAID" }, _sum: { total: true } }),
    db.invoice.aggregate({ where: { paidAt: { gte: lastMonthStart, lte: lastMonthEnd }, status: "PAID" }, _sum: { total: true } }),
    db.task.count({ where: { assigneeId: userId, status: { notIn: ["DONE", "CANCELLED"] }, dueDate: { lt: now } } }),
    db.lead.aggregate({ where: { stage: { in: ["NEW", "CONTACTED", "PROPOSAL_SENT", "NEGOTIATION"] } }, _sum: { value: true } }),
    db.lead.count({ where: { stage: { in: ["NEW", "CONTACTED", "PROPOSAL_SENT", "NEGOTIATION"] } } }),
    db.activity.findMany({
      include: { user: { select: { id: true, name: true, image: true } } },
      orderBy: { createdAt: "desc" }, take: 10,
    }),
    db.task.findMany({
      where: { assigneeId: userId, status: { notIn: ["DONE", "CANCELLED"] } },
      include: { project: { select: { id: true, name: true } } },
      orderBy: { dueDate: "asc" as const }, take: 10,
    }),
    db.client.findMany({
      orderBy: { updatedAt: "desc" }, take: 5,
      include: { assignedTo: { select: { id: true, name: true } } },
    }),
    db.task.findMany({
      where: { dueDate: { gte: now, lte: new Date(now.getTime() + 7 * 86400000) }, status: { notIn: ["DONE", "CANCELLED"] } },
      include: { project: { select: { id: true, name: true } }, assignee: { select: { id: true, name: true } } },
      orderBy: { dueDate: "asc" }, take: 10,
    }),
  ])

  return {
    activeProjects,
    projectsTrend: activeProjects - projectsLastMonth,
    revenueThisMonth: Number(revenueThisMonth._sum.total || 0),
    revenueLastMonth: Number(revenueLastMonth._sum.total || 0),
    overdueTasks,
    totalLeadValue: Number(leadValueAgg._sum.value || 0),
    leadCount: leadCountResult,
    activities: JSON.parse(JSON.stringify(activities)),
    myTasks: JSON.parse(JSON.stringify(myTasks)),
    recentClients: JSON.parse(JSON.stringify(recentClients)),
    milestones: JSON.parse(JSON.stringify(deadlines)),
  }
})

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const data = await getDashboardData(session.user.id)

  return <DashboardClient data={data} />
}
