"use client"

import { useState, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { toast } from "sonner"

import { moveLeadStage } from "@/lib/actions/leads"
import { LeadColumn } from "./lead-column"
import { LeadCard } from "./lead-card"
import { LeadDetailPanel } from "./lead-detail-panel"
import { CreateLeadDialog } from "./create-lead-dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Globe } from "lucide-react"

type Lead = any
type Client = { id: string; name: string }

const STAGES = [
  { key: "NEW", label: "New" },
  { key: "CONTACTED", label: "Contacted" },
  { key: "PROPOSAL_SENT", label: "Proposal Sent" },
  { key: "NEGOTIATION", label: "Negotiation" },
  { key: "WON", label: "Won" },
  { key: "LOST", label: "Lost" },
]

interface Props {
  leads: Lead[]
  clients: Client[]
}

export function LeadsBoard({ leads, clients }: Props) {
  const router = useRouter()
  const [activeLead, setActiveLead] = useState<Lead | null>(null)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [landingFilter, setLandingFilter] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const filtered = useMemo(() => {
    if (!landingFilter) return leads
    return leads.filter((l) => l.externalId || l.source === "quiz" || l.source === "calculator" || l.source === "exit_intent")
  }, [leads, landingFilter])

  const landingLeadsCount = useMemo(() => {
    return leads.filter((l) => l.externalId).length
  }, [leads])

  const grouped = useMemo(() => {
    const map: Record<string, Lead[]> = {}
    STAGES.forEach((s) => {
      map[s.key] = filtered
        .filter((l) => l.stage === s.key)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    })
    return map
  }, [filtered])

  function handleDragStart(event: DragStartEvent) {
    const lead = leads.find((l) => l.id === event.active.id)
    if (lead) setActiveLead(lead)
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveLead(null)
    const { active, over } = event
    if (!over) return

    const leadId = active.id as string
    const targetColumn = over.id as string

    const lead = leads.find((l) => l.id === leadId)
    if (!lead || lead.stage === targetColumn) return

    const result = await moveLeadStage(leadId, targetColumn)
    if (result.error) {
      toast.error("Failed to move lead")
      return
    }
    toast.success(`Lead moved to ${STAGES.find((s) => s.key === targetColumn)?.label}`)
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant={landingFilter ? "default" : "outline"}
            size="sm"
            onClick={() => setLandingFilter(!landingFilter)}
            className="gap-2"
          >
            <Globe className="h-4 w-4" />
            С сайта
            {landingLeadsCount > 0 && (
              <Badge variant="secondary" className="ml-1">{landingLeadsCount}</Badge>
            )}
          </Button>
        </div>
        <CreateLeadDialog clients={clients} onCreated={() => router.refresh()} />
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const items = grouped[stage.key] || []
            const isWinLose = stage.key === "WON" || stage.key === "LOST"

            return (
              <LeadColumn
                key={stage.key}
                id={stage.key}
                label={stage.label}
                count={items.length}
                isWinLose={isWinLose}
              >
                <SortableContext
                  items={items.map((l) => l.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {items.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      onClick={() => setSelectedLead(lead)}
                    />
                  ))}
                </SortableContext>
              </LeadColumn>
            )
          })}
        </div>

        <DragOverlay>
          {activeLead && (
            <div className="opacity-90 rotate-2">
              <LeadCard lead={activeLead} onClick={() => {}} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <LeadDetailPanel
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        clients={clients}
        onUpdated={() => router.refresh()}
      />
    </div>
  )
}
