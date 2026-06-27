"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { toast } from "sonner"
import { ArrowLeft, Send, CheckCircle, XCircle, FileText, Loader2 } from "lucide-react"

import { updateEstimateStatus, convertEstimateToInvoice } from "@/lib/actions/estimates"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

type Estimate = any

interface Props { estimate: Estimate }

const statusColors: Record<string, string> = {
  DRAFT: "bg-zinc-100 text-zinc-700", SENT: "bg-blue-100 text-blue-700",
  ACCEPTED: "bg-green-100 text-green-700", DECLINED: "bg-red-100 text-red-700",
}

export function EstimateView({ estimate }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function handleStatus(status: string) {
    setLoading(status)
    const result = await updateEstimateStatus(estimate.id, status)
    setLoading(null)
    if (result.error) { toast.error("Failed"); return }
    toast.success(`Estimate ${status.toLowerCase()}`)
    router.refresh()
  }

  async function handleConvert() {
    setLoading("convert")
    const result = await convertEstimateToInvoice(estimate.id)
    setLoading(null)
    if (result.error || !result.data) { toast.error("Failed to convert"); return }
    toast.success("Estimate converted to invoice")
    router.push(`/dashboard/finance/invoices/${result.data.id}`)
  }

  const lineItems = typeof estimate.lineItems === "string" ? JSON.parse(estimate.lineItems) : estimate.lineItems

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/finance")}><ArrowLeft className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold">Estimate</h1>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium mt-1 ${statusColors[estimate.status] || ""}`}>{estimate.status}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {estimate.status === "DRAFT" && (
            <Button size="sm" onClick={() => handleStatus("SENT")} disabled={loading !== null}>
              {loading === "SENT" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}Send
            </Button>
          )}
          {estimate.status === "SENT" && (
            <>
              <Button size="sm" onClick={() => handleStatus("ACCEPTED")} disabled={loading !== null}>
                {loading === "ACCEPTED" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}Accept
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleStatus("DECLINED")} disabled={loading !== null}>
                <XCircle className="mr-2 h-4 w-4" />Decline
              </Button>
              <Button size="sm" variant="outline" onClick={handleConvert} disabled={loading !== null}>
                {loading === "convert" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}Convert to Invoice
              </Button>
            </>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-8 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-lg font-bold" style={{ fontSize: "1.25rem" }}>ESTIMATE</h2>
              <p className="text-sm text-muted-foreground mt-1">Date: {format(new Date(estimate.createdAt), "MMMM d, yyyy")}</p>
              {estimate.validUntil && <p className="text-sm text-muted-foreground">Valid until: {format(new Date(estimate.validUntil), "MMMM d, yyyy")}</p>}
            </div>
            <div className="text-right">
              <p className="font-semibold">{estimate.client?.name || "Client"}</p>
              {estimate.client?.company && <p className="text-sm text-muted-foreground">{estimate.client.company}</p>}
              {estimate.client?.email && <p className="text-sm text-muted-foreground">{estimate.client.email}</p>}
            </div>
          </div>

          <Separator />

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left py-3 font-medium">Description</th>
                <th className="text-right py-3 font-medium">Qty</th>
                <th className="text-right py-3 font-medium">Unit Price</th>
                <th className="text-right py-3 font-medium">Tax</th>
                <th className="text-right py-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {(lineItems || []).map((item: any, i: number) => (
                <tr key={i} className="border-b">
                  <td className="py-3">{item.description}</td>
                  <td className="text-right py-3">{item.quantity}</td>
                  <td className="text-right py-3">${Number(item.unitPrice).toFixed(2)}</td>
                  <td className="text-right py-3">{(item.tax || 0)}%</td>
                  <td className="text-right py-3 font-medium">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-1 text-right text-sm ml-auto w-64">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${Number(estimate.subtotal).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>${Number(estimate.tax).toFixed(2)}</span></div>
            <Separator />
            <div className="flex justify-between text-lg font-bold"><span>Total ({estimate.currency})</span><span>${Number(estimate.total).toFixed(2)}</span></div>
          </div>

          {estimate.notes && (
            <div className="pt-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
              <p className="text-sm">{estimate.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
