import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { EstimateView } from "@/components/crm/finance/estimate-view"

interface PageProps { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: "Estimate | CRM" }

export default async function EstimateDetailPage({ params }: PageProps) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id } = await params

  const estimate = await db.estimate.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, name: true, email: true, company: true } },
    },
  })

  if (!estimate) notFound()

  return <EstimateView estimate={JSON.parse(JSON.stringify(estimate))} />
}
