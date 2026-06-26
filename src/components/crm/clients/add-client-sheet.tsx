"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { createClientSchema } from "@/lib/validations"
import { createClient } from "@/lib/actions/clients"
import type { z } from "zod"

type Schema = z.infer<typeof createClientSchema>
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type User = { id: string; name: string | null }

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  users: User[]
}

export function AddClientSheet({ open, onOpenChange, users }: Props) {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Schema>({
    resolver: zodResolver(createClientSchema) as any,
    defaultValues: { status: "ACTIVE", source: "OTHER", tags: [] } as any,
  })

  const onSubmit = useCallback(
    async (data: Schema) => {
    const fd = new FormData()
      Object.entries(data as Record<string, unknown>).forEach(([k, v]) => {
        if (k === "tags") {
          ;(v as string[]).forEach((t: string) => fd.append("tags", t))
        } else if (v !== null && v !== undefined) {
          fd.set(k, String(v))
        }
      })

      const result = await createClient(fd)
      if (result.error) {
        toast.error(typeof result.error === "string" ? result.error : "Validation failed")
        return
      }
      toast.success("Client created")
      reset()
      onOpenChange(false)
      router.refresh()
    },
    [reset, onOpenChange, router]
  )

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Add Client</SheetTitle>
          <SheetDescription>Create a new client record</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-6">
          <div className="space-y-2">
            <Label htmlFor="name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input id="name" {...register("name")} placeholder="Client name" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...register("email")} placeholder="client@company.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" {...register("phone")} placeholder="+1-555-0000" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" {...register("company")} placeholder="Company Inc." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                defaultValue="ACTIVE"
                onValueChange={(v) => setValue("status", v as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["LEAD", "ACTIVE", "INACTIVE", "CHURNED"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Select
                defaultValue="OTHER"
                onValueChange={(v) => setValue("source", v as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["REFERRAL", "WEBSITE", "COLD", "OTHER"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Assigned To</Label>
            <Select onValueChange={(v) => setValue("assignedToId" as any, v === "unassigned" ? null : v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name || u.id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input id="website" {...register("website")} placeholder="https://" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" {...register("notes")} placeholder="Internal notes..." />
          </div>
          <SheetFooter className="pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Client
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
