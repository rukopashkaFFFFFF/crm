import { useSession } from "next-auth/react"

export function useRole() {
  const { data: session } = useSession()
  return {
    role: session?.user?.role ?? null,
    isOwner: session?.user?.role === "OWNER",
    isPM: session?.user?.role === "PM",
    isDeveloper: session?.user?.role === "DEVELOPER",
    isDesigner: session?.user?.role === "DESIGNER",
    isSales: session?.user?.role === "SALES",
  }
}
