"use client"

import { useState, useEffect, useCallback } from "react"
import { Bell, CheckCheck, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { getUnreadCount, getNotifications, markNotificationRead, markAllNotificationsRead } from "@/lib/actions/notifications"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Notification = {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  link: string | null
  createdAt: string
}

const typeIcons: Record<string, string> = {
  TASK_ASSIGNED: "📋",
  MENTION: "💬",
  INVOICE_SENT: "📄",
  PAYMENT: "💳",
  PROJECT_UPDATED: "🔄",
  LEAD_WON: "🎉",
  LEAD_LOST: "😔",
  INFO: "ℹ️",
  WARNING: "⚠️",
  SUCCESS: "✅",
  ERROR: "❌",
}

export function NotificationBell() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)

  const fetchAll = useCallback(async () => {
    const [count, items] = await Promise.all([getUnreadCount(), getNotifications()])
    setUnread(count)
    setNotifications(items as Notification[])
  }, [])

  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 30000)
    return () => clearInterval(interval)
  }, [fetchAll])

  async function handleMarkRead(id: string, link?: string | null) {
    await markNotificationRead(id)
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    setUnread((prev) => Math.max(0, prev - 1))
    if (link) router.push(link)
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead()
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnread(0)
    toast.success("All notifications marked as read")
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
              {unread > 9 ? "9+" : unread}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-[70vh] overflow-y-auto">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unread > 0 && (
            <button onClick={handleMarkAllRead} className="text-xs text-primary hover:underline flex items-center gap-1">
              <CheckCheck className="h-3 w-3" /> Mark all read
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">No notifications</p>
        )}
        {notifications.map((n) => (
          <DropdownMenuItem
            key={n.id}
            className={`flex items-start gap-3 py-3 cursor-pointer ${!n.read ? "bg-muted/50" : ""}`}
            onClick={() => handleMarkRead(n.id, n.link)}
          >
            <span className="text-lg mt-0.5">{typeIcons[n.type] || "ℹ️"}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{n.title}</p>
              <p className="text-xs text-muted-foreground truncate">{n.message}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {format(new Date(n.createdAt), "MMM d, h:mm a")}
              </p>
            </div>
            {!n.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
