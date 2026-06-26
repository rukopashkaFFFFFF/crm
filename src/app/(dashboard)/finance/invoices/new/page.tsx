import type { Metadata } from "next"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { InvoiceBuilder } from "@/components/crm/finance/invoice-builder"

export const metadata: Metadata = { title: "New Invoice | CRM" }

export default async function NewInvoicePage() {
  const session = await auth()
  if (!session) redirect("/login")

  const [clients, projects] = await Promise.all([
    db.client.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.project.findMany({ select: { id: true, name: true, clientId: true }, orderBy: { name: "asc" } }),
  ])

  return <InvoiceBuilder clients={JSON.parse(JSON.stringify(clients))} projects={JSON.parse(JSON.stringify(projects))} />
}
