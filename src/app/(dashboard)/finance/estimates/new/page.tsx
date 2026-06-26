import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { EstimateBuilder } from "@/components/crm/finance/estimate-builder"

export const metadata: Metadata = { title: "New Estimate | CRM" }

export default async function NewEstimatePage() {
  const session = await auth()
  if (!session) redirect("/login")

  const [clients, projects] = await Promise.all([
    db.client.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.project.findMany({ select: { id: true, name: true, clientId: true }, orderBy: { name: "asc" } }),
  ])

  return <EstimateBuilder clients={JSON.parse(JSON.stringify(clients))} projects={JSON.parse(JSON.stringify(projects))} />
}
