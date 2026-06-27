"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2, X } from "lucide-react"

import { updateLeadSchema } from "@/lib/validations"
import type { z } from "zod"

type Schema = z.infer<typeof updateLeadSchema>
import { updateLead } from "@/lib/actions/leads"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { format } from "date-fns"

type Lead = any
type Client = { id: string; name: string }

interface Props {
  lead: Lead | null
  onClose: () => void
  clients: Client[]
  onUpdated: () => void
}

export function LeadDetailPanel({ lead, onClose, clients, onUpdated }: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(!!lead)
  }, [lead])

  useEffect(() => {
    if (!open) onClose()
  }, [open, onClose])

  if (!lead) return null

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-lg bg-background shadow-xl border-l h-full overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-lg font-semibold">{lead.client?.name || "Lead"}</h2>
                <Badge className="mt-1">{lead.stage}</Badge>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Value</Label>
                  <p className="text-xl font-bold">${Number(lead.value).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Probability</Label>
                  <p className="text-xl font-bold">{lead.probability}%</p>
                </div>
              </div>

              {lead.expectedCloseDate && (
                <div>
                  <Label className="text-xs text-muted-foreground">Expected Close</Label>
                  <p>{format(new Date(lead.expectedCloseDate), "MMMM d, yyyy")}</p>
                </div>
              )}

              {lead.lostReason && (
                <div>
                  <Label className="text-xs text-muted-foreground">Lost Reason</Label>
                  <p className="text-destructive">{lead.lostReason}</p>
                </div>
              )}

              {lead.externalId && (
                <div className="space-y-2 p-3 rounded-lg bg-muted/50">
                  <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    🌐 Данные с лендинга
                  </h4>
                  <div className="text-xs space-y-1 text-muted-foreground">
                    <p><span className="font-medium text-foreground">Заявка:</span> {lead.externalId}</p>
                    <p><span className="font-medium text-foreground">Источник:</span> {lead.source || "—"}</p>
                    {lead.quizAnswers && typeof lead.quizAnswers === "object" && (
                      <div>
                        <span className="font-medium text-foreground">Ответы квиза:</span>
                        <pre className="mt-1 text-[11px] whitespace-pre-wrap">
                          {JSON.stringify(lead.quizAnswers, null, 2)}
                        </pre>
                      </div>
                    )}
                    {lead.utmData && typeof lead.utmData === "object" && Object.keys(lead.utmData).length > 0 && (
                      <div className="mt-2">
                        <span className="font-medium text-foreground">UTM / Источник:</span>
                        <pre className="mt-1 text-[11px] whitespace-pre-wrap">
                          {JSON.stringify(lead.utmData, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <Separator />

              <LeadEditForm lead={lead} onSuccess={onUpdated} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function Separator() {
  return <div className="h-px bg-border" />
}

function LeadEditForm({ lead, onSuccess }: { lead: Lead; onSuccess: () => void }) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Schema>({
    resolver: zodResolver(updateLeadSchema) as any,
    defaultValues: {
      stage: lead.stage,
      value: Number(lead.value),
      probability: lead.probability,
      notes: lead.notes || "",
      lostReason: lead.lostReason || "",
      expectedCloseDate: lead.expectedCloseDate
        ? format(new Date(lead.expectedCloseDate), "yyyy-MM-dd")
        : "",
    },
  })

  async function onSubmit(data: Schema) {
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => {
      if (v !== null && v !== undefined) fd.set(k, String(v))
    })

    const result = await updateLead(lead.id, fd)
    if (result.error) {
      toast.error("Failed to update")
      return
    }
    toast.success("Lead updated")
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Stage</Label>
        <Select
          defaultValue={lead.stage}
          onValueChange={(v) => setValue("stage", v as any)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["NEW", "CONTACTED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"].map((s) => (
              <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="value">Value ($)</Label>
          <Input id="value" type="number" step="0.01" {...register("value")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="probability">Probability %</Label>
          <Input id="probability" type="number" min={0} max={100} {...register("probability")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="expectedCloseDate">Expected Close Date</Label>
        <Input id="expectedCloseDate" type="date" {...register("expectedCloseDate")} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" rows={3} {...register("notes")} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lostReason">Lost Reason</Label>
        <Input id="lostReason" {...register("lostReason")} placeholder="Why was this lost?" />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  )
}
