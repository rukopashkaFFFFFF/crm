import type { Metadata } from "next"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { canAccess } from "@/lib/permissions"
import { SettingsPageClient } from "./settings-page-client"

export const metadata: Metadata = { title: "Settings | CRM" }

export default async function SettingsPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const canManageTeam = canAccess(session.user.role, "team", "manage")
  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true, avatar: true, active: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  })

  return <SettingsPageClient users={JSON.parse(JSON.stringify(users))} canInvite={canManageTeam} />
}
