import type { Role } from "@/generated/prisma/client"

type Permission = {
  canView: string[]
  canManage: string[]
}

const permissions: Record<string, Permission> = {
  OWNER: {
    canView: ["*"],
    canManage: ["*"],
  },
  PM: {
    canView: ["dashboard", "clients", "projects", "tasks", "time", "invoices", "estimates", "team", "reports", "analytics"],
    canManage: ["projects", "clients", "tasks", "time", "estimates"],
  },
  DEVELOPER: {
    canView: ["dashboard", "projects", "tasks", "time"],
    canManage: ["tasks", "time"],
  },
  DESIGNER: {
    canView: ["dashboard", "projects", "tasks"],
    canManage: ["tasks"],
  },
  SALES: {
    canView: ["dashboard", "clients", "leads", "estimates"],
    canManage: ["clients", "leads", "estimates"],
  },
}

export function canAccess(role: string, resource: string, action: "view" | "manage"): boolean {
  const p = permissions[role as keyof typeof permissions]
  if (!p) return false

  const list = action === "manage" ? p.canManage : p.canView

  if (p.canView.includes("*")) return true
  if (list.includes(resource)) return true

  return false
}

export function getRoleBadgeVariant(role: Role): "default" | "secondary" | "destructive" | "outline" {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    OWNER: "destructive",
    PM: "default",
    DEVELOPER: "secondary",
    DESIGNER: "outline",
    SALES: "secondary",
  }
  return variants[role] ?? "outline"
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    OWNER: "Owner",
    PM: "Project Manager",
    DEVELOPER: "Developer",
    DESIGNER: "Designer",
    SALES: "Sales",
  }
  return labels[role] ?? role
}
