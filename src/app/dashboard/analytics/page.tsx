import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { cache } from "react"
import { AnalyticsClient } from "@/components/crm/analytics-client"

export const metadata: Metadata = { title: "Analytics | CRM" }

const getAnalyticsData = cache(async () => {
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 1)

  const [
    monthlyRevenue,
    leads,
    projects,
    invoices,
    tasks,
    users,
    timeEntries,
    clients,
  ] = await Promise.all([
    db.invoice.findMany({
      where: { paidAt: { gte: startOfYear }, status: "PAID" },
      select: { total: true, paidAt: true, clientId: true },
      orderBy: { paidAt: "asc" },
    }),
    db.lead.findMany({
      include: { client: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.project.findMany({
      select: { id: true, name: true, status: true, budget: true, clientId: true, client: { select: { name: true } } },
    }),
    db.invoice.findMany({ where: { status: "PAID" }, select: { total: true, clientId: true } }),
    db.task.findMany({
      select: { id: true, status: true, completedAt: true, createdAt: true, assigneeId: true, projectId: true },
    }),
    db.user.findMany({
      where: { active: true },
      select: { id: true, name: true, image: true, role: true },
    }),
    db.timeEntry.findMany({
      where: { date: { gte: startOfYear } },
      include: { user: { select: { id: true, name: true } } },
    }),
    db.client.findMany({ select: { id: true, name: true } }),
  ])

  return {
    monthlyRevenue: JSON.parse(JSON.stringify(monthlyRevenue)),
    leads: JSON.parse(JSON.stringify(leads)),
    projects: JSON.parse(JSON.stringify(projects)),
    paidInvoices: JSON.parse(JSON.stringify(invoices)),
    tasks: JSON.parse(JSON.stringify(tasks)),
    users: JSON.parse(JSON.stringify(users)),
    timeEntries: JSON.parse(JSON.stringify(timeEntries)),
    clients: JSON.parse(JSON.stringify(clients)),
  }
})

export default async function AnalyticsPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const data = await getAnalyticsData()

  return <AnalyticsClient data={data} />
}
