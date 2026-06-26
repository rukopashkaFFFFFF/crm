import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { generateInviteToken, getInviteExpiry } from "@/lib/auth-helpers"
import { inviteSchema } from "@/lib/validations"
import { sendInviteEmail } from "@/lib/mail"
import { canAccess } from "@/lib/permissions"

export async function POST(request: Request) {
  try {
    const session = await auth()

    if (!session || !canAccess(session.user.role, "team", "manage")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const body = await request.json()
    const parsed = inviteSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { email, role } = parsed.data

    const existingUser = await db.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 })
    }

    const existingInvite = await db.inviteToken.findFirst({
      where: { email, usedAt: null, expiresAt: { gte: new Date() } },
    })

    if (existingInvite) {
      return NextResponse.json({ error: "An active invite already exists for this email" }, { status: 409 })
    }

    const token = generateInviteToken()
    const expiresAt = getInviteExpiry()

    await db.inviteToken.create({
      data: {
        email,
        token,
        role,
        invitedById: session.user.id,
        expiresAt,
      },
    })

    const inviteLink = `${process.env.NEXTAUTH_URL}/register?token=${token}`
    await sendInviteEmail(email, inviteLink, session.user.name ?? "A team member")

    return NextResponse.json({ message: "Invitation sent successfully" })
  } catch (error) {
    console.error("Invite error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
