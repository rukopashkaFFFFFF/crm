import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"

import { verifyPassword } from "./auth-helpers"

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.picture = user.image
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
    authorized({ auth, request: { nextUrl } }) {
      const { pathname } = nextUrl
      const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register")
      const isApiAuthRoute = pathname.startsWith("/api/auth")
      const isClientPortal = pathname.startsWith("/client-portal")
      const isPublic = isAuthPage || isApiAuthRoute || isClientPortal

      if (!auth && !isPublic) {
        return Response.redirect(new URL("/login", nextUrl))
      }

      if (auth && isAuthPage) {
        return Response.redirect(new URL("/dashboard", nextUrl))
      }

      return true
    },
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const { email, password } = credentials as { email: string; password: string }

        if (!email || !password) return null

        const { db } = await import("@/lib/db")

        const user = await db.user.findUnique({
          where: { email: email.toLowerCase() },
        })

        if (!user || !user.password || !user.active) return null

        const isValid = await verifyPassword(password, user.password)
        if (!isValid) return null

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatar,
          role: user.role,
        }
      },
    }),
  ],
}
