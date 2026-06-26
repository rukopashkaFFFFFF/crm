import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { InvoiceView } from "@/components/crm/finance/invoice-view"

interface PageProps { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: "Invoice | CRM" }

export default async function InvoiceDetailPage({ params }: PageProps) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id } = await params

  const invoice = await db.invoice.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, name: true, email: true, company: true, phone: true, website: true } },
      project: { select: { id: true, name: true } },
      payments: { orderBy: { date: "desc" } },
    },
  })

  if (!invoice) notFound()

  return <InvoiceView invoice={JSON.parse(JSON.stringify(invoice))} />
}
