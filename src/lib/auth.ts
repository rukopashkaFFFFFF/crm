import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { cookies } from "next/headers"
import { decode } from "next-auth/jwt"

import { db } from "./db"
import { authConfig } from "./auth.config"

export const { handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
})

const SESSION_COOKIE = "next-auth.session-token"

export async function auth() {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get(SESSION_COOKIE)?.value
    if (!raw) return null
    const token = await decode({ token: raw, secret: process.env.NEXTAUTH_SECRET } as any)
    if (!token) return null
    return {
      user: {
        id: token.id as string,
        email: token.email as string,
        name: token.name as string | null,
        role: token.role as string,
        image: token.picture as string | null,
      },
      expires: token.exp ? new Date((token.exp as number) * 1000).toISOString() : "",
    }
  } catch {
    return null
  }
}
