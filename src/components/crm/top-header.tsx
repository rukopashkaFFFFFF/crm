"use client"

import { NotificationBell } from "@/components/crm/notifications/notification-bell"

export function TopHeader() {
  return (
    <header className="flex items-center justify-end h-14 px-6 border-b bg-background">
      <div className="flex items-center gap-3">
        <NotificationBell />
      </div>
    </header>
  )
}
