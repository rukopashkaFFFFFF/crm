import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { auth } from "@/lib/auth"
import { canAccess } from "@/lib/permissions"
import { randomBytes } from "crypto"
import { addDays } from "date-fns"
import { sendPortalLinkEmail } from "@/lib/mail"

export async function POST(request: Request) {
  const session = await auth()
  if (!session || !canAccess(session.user.role, "projects", "manage")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  const { projectId } = await request.json()
  if (!projectId) return NextResponse.json({ error: "Project ID required" }, { status: 400 })

  const project = await db.project.findUnique({
    where: { id: projectId },
    include: { client: { select: { id: true, name: true, email: true } } },
  })
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })
  if (!project.client.email) return NextResponse.json({ error: "Client has no email" }, { status: 400 })

  const token = randomBytes(24).toString("hex")
  const expiresAt = addDays(new Date(), 90)

  await db.clientPortalToken.create({
    data: {
      clientId: project.clientId,
      projectId: project.id,
      token,
      expiresAt,
    },
  })

  const portalUrl = `${process.env.NEXTAUTH_URL}/client-portal/${token}`
  await sendPortalLinkEmail(project.client.email, project.client.name, portalUrl, project.name)

  return NextResponse.json({ token, url: portalUrl, expiresAt })
}
