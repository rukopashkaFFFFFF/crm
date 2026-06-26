import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { hashPassword } from "@/lib/auth-helpers"
import { registerSchema } from "@/lib/validations"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { name, password, token } = parsed.data

    const invite = await db.inviteToken.findUnique({
      where: { token },
    })

    if (!invite) {
      return NextResponse.json({ error: "Invalid or expired invite token" }, { status: 400 })
    }

    if (invite.usedAt) {
      return NextResponse.json({ error: "This invite has already been used" }, { status: 400 })
    }

    if (new Date() > invite.expiresAt) {
      return NextResponse.json({ error: "Invite token has expired" }, { status: 400 })
    }

    const existingUser = await db.user.findUnique({
      where: { email: invite.email },
    })

    if (existingUser) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 409 })
    }

    const hashedPassword = hashPassword(password)

    const user = await db.user.create({
      data: {
        name,
        email: invite.email,
        password: hashedPassword,
        role: invite.role,
        active: true,
      },
    })

    await db.inviteToken.update({
      where: { id: invite.id },
      data: { usedAt: new Date() },
    })

    return NextResponse.json({
      message: "Account created successfully",
      userId: user.id,
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
