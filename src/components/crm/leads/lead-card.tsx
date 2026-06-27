"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Globe } from "lucide-react"

type Lead = any

interface Props {
  lead: Lead
  onClick: () => void
}

function getInitials(name: string) {
  return name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
}

export function LeadCard({ lead, onClick }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const probColor =
    lead.probability >= 80 ? "bg-green-500" :
    lead.probability >= 50 ? "bg-yellow-500" :
    lead.probability >= 20 ? "bg-orange-500" :
    "bg-red-500"

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        "rounded-lg border bg-card p-3 cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md",
        isDragging && "opacity-50 shadow-lg"
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-sm font-medium leading-tight truncate">{lead.client?.name || "Unknown"}</p>
          {lead.externalId && (
            <Badge variant="outline" className="text-[10px] gap-1 border-blue-500/50 text-blue-400 shrink-0">
              <Globe className="h-2.5 w-2.5" />
              {lead.externalId}
            </Badge>
          )}
        </div>
        {lead.expectedCloseDate && (
          <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2 shrink-0">
            {format(new Date(lead.expectedCloseDate), "MMM d")}
          </span>
        )}
      </div>

      {lead.value > 0 && (
        <p className="text-sm font-semibold mb-2">
          ${Number(lead.value).toLocaleString()}
        </p>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", probColor)}
              style={{ width: `${lead.probability}%` }}
            />
          </div>
          <span className="text-[10px] font-medium text-muted-foreground w-8 text-right">
            {lead.probability}%
          </span>
        </div>
      </div>
    </div>
  )
}
