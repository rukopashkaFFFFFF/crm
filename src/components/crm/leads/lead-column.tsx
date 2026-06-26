"use client"

import { useDroppable } from "@dnd-kit/core"
import { cn } from "@/lib/utils"

interface Props {
  id: string
  label: string
  count: number
  isWinLose?: boolean
  children: React.ReactNode
}

export function LeadColumn({ id, label, count, isWinLose, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col min-w-[280px] w-[280px] shrink-0 rounded-lg border bg-muted/30",
        isOver && "ring-2 ring-primary",
        isWinLose && "opacity-80"
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{label}</h3>
          <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-muted text-[11px] font-medium">
            {count}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-2 p-3 overflow-y-auto max-h-[calc(100vh-240px)]">
        {children}
      </div>
    </div>
  )
}
