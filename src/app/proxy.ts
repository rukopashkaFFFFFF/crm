import { getToken } from "next-auth/jwt"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const publicRoutes = ["/login", "/register"]
const apiAuthPrefix = "/api/auth"
const clientPortalPrefix = "/client-portal"

export async function proxy(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })
  const { pathname } = request.nextUrl

  const isPublic = publicRoutes.some((r) => pathname.startsWith(r))
  const isApiAuth = pathname.startsWith(apiAuthPrefix)
  const isClientPortal = pathname.startsWith(clientPortalPrefix)

  if (isApiAuth || isClientPortal) {
    return NextResponse.next()
  }

  if (!token && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (token && isPublic) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
