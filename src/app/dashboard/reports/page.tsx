import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ReportsOverview } from "@/components/crm/reports/reports-overview"

export const metadata: Metadata = { title: "Reports | CRM" }

export default async function ReportsPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfYear = new Date(now.getFullYear(), 0, 1)

  const [timeEntries, users, projects, invoices] = await Promise.all([
    db.timeEntry.findMany({
      where: { date: { gte: startOfYear } },
      include: { task: { select: { title: true, projectId: true, project: { select: { name: true, clientId: true, budget: true } } } }, user: { select: { id: true, name: true, hourlyRate: true } } },
      orderBy: { date: "desc" },
    }),
    db.user.findMany({ where: { active: true }, select: { id: true, name: true, role: true, hourlyRate: true, capacityHours: true } }),
    db.project.findMany({ include: { client: { select: { name: true } } } }),
    db.invoice.findMany({ where: { status: "PAID" }, select: { id: true, total: true, clientId: true, createdAt: true } }),
  ])

  return (
    <ReportsOverview
      timeEntries={JSON.parse(JSON.stringify(timeEntries))}
      users={JSON.parse(JSON.stringify(users))}
      projects={JSON.parse(JSON.stringify(projects))}
      invoices={JSON.parse(JSON.stringify(invoices))}
    />
  )
}
