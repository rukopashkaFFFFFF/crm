import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ClientDetailClient } from "@/components/crm/clients/client-detail-client"

export const metadata: Metadata = {
  title: "Client | CRM",
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ClientDetailPage({ params }: PageProps) {
  const session = await auth()
  if (!session) redirect("/login")

  const { id } = await params

  const client = await db.client.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true, image: true } },
      leads: { orderBy: { createdAt: "desc" } },
      projects: {
        include: { pm: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
      activities: {
        include: { user: { select: { id: true, name: true, image: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
      invoices: { orderBy: { createdAt: "desc" } },
    },
  })

  if (!client) notFound()

  const users = await db.user.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  })

  return (
    <ClientDetailClient
      client={JSON.parse(JSON.stringify(client))}
      users={JSON.parse(JSON.stringify(users))}
    />
  )
}
