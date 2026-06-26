"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import {
  Pencil,
  Trash2,
  FileText,
  MoreHorizontal,
  Mail,
  Phone,
  Globe,
  MapPin,
  Building2,
  User,
} from "lucide-react"
import { toast } from "sonner"

import { deleteClient, updateClientNotes } from "@/lib/actions/clients"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type Client = any
type User = { id: string; name: string | null }

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  LEAD: "secondary",
  ACTIVE: "default",
  INACTIVE: "outline",
  CHURNED: "destructive",
}

function getInitials(name: string) {
  return name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
}

interface Props {
  client: Client
  users: User[]
}

export function ClientDetailClient({ client, users }: Props) {
  const router = useRouter()
  const [notes, setNotes] = useState(client.notes || "")
  const [savingNotes, setSavingNotes] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  async function handleSaveNotes() {
    setSavingNotes(true)
    const result = await updateClientNotes(client.id, notes)
    setSavingNotes(false)
    if (result.error) {
      toast.error("Failed to save notes")
      return
    }
    toast.success("Notes saved")
  }

  async function handleDelete() {
    const result = await deleteClient(client.id)
    if (result.error) {
      toast.error("Failed to delete client")
      return
    }
    toast.success("Client deleted")
    router.push("/dashboard/clients")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">{getInitials(client.name)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{client.name}</h1>
              <Badge variant={statusColors[client.status] || "outline"}>
                {client.status}
              </Badge>
            </div>
            {client.company && (
              <p className="text-muted-foreground flex items-center gap-1.5 mt-1">
                <Building2 className="h-3.5 w-3.5" />
                {client.company}
              </p>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem>
              <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowDelete(true)} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="projects">Projects ({client.projects?.length || 0})</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="invoices">Invoices ({client.invoices?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {client.email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <a href={`mailto:${client.email}`} className="hover:underline">{client.email}</a>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <a href={`tel:${client.phone}`} className="hover:underline">{client.phone}</a>
                  </div>
                )}
                {client.website && (
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <a href={client.website} target="_blank" rel="noreferrer" className="hover:underline">
                      {client.website}
                    </a>
                  </div>
                )}
                {client.country && (
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {client.country}
                  </div>
                )}
                {client.assignedTo && (
                  <div className="flex items-center gap-3 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    Assigned to: {client.assignedTo.name}
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  Source: {client.source}
                </div>
                {client.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {client.tags.map((tag: string) => (
                      <Badge key={tag} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add internal notes..."
                  rows={6}
                />
                <Button
                  size="sm"
                  onClick={handleSaveNotes}
                  disabled={savingNotes || notes === (client.notes || "")}
                >
                  {savingNotes ? "Saving..." : "Save Notes"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {client.leads?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Deal History</CardTitle>
              </CardHeader>
              <CardContent>
                {client.leads.map((lead: any) => (
                  <div key={lead.id} className="flex items-center justify-between py-2">
                    <div>
                      <Badge>{lead.stage}</Badge>
                      {lead.value && (
                        <span className="ml-2 text-sm font-medium">
                          ${Number(lead.value).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {lead.createdAt && format(new Date(lead.createdAt), "MMM d, yyyy")}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="projects" className="mt-6">
          {(!client.projects || client.projects.length === 0) ? (
            <p className="text-muted-foreground py-8 text-center">No projects yet</p>
          ) : (
            <div className="space-y-3">
              {client.projects.map((project: any) => (
                <Card key={project.id}>
                  <CardContent className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-medium">{project.name}</p>
                      <p className="text-sm text-muted-foreground">
                        PM: {project.pm?.name || "Unassigned"}
                      </p>
                    </div>
                    <Badge>{project.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          {(!client.activities || client.activities.length === 0) ? (
            <p className="text-muted-foreground py-8 text-center">No activity recorded</p>
          ) : (
            <div className="space-y-4">
              {client.activities.map((activity: any) => (
                <div key={activity.id} className="flex gap-4 text-sm">
                  <Avatar className="h-8 w-8 mt-0.5">
                    <AvatarFallback className="text-[10px]">
                      {getInitials(activity.user?.name || "U")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{activity.user?.name || "System"}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{activity.type}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-0.5">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(activity.createdAt), "MMM d, yyyy h:mm a")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="invoices" className="mt-6">
          {(!client.invoices || client.invoices.length === 0) ? (
            <p className="text-muted-foreground py-8 text-center">No invoices yet</p>
          ) : (
            <div className="space-y-3">
              {client.invoices.map((invoice: any) => (
                <Card key={invoice.id}>
                  <CardContent className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-medium">{invoice.number}</p>
                      <p className="text-sm text-muted-foreground">
                        ${Number(invoice.total).toLocaleString()} — Due {invoice.dueDate ? format(new Date(invoice.dueDate), "MMM d, yyyy") : "N/A"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        invoice.status === "PAID" ? "default" :
                        invoice.status === "OVERDUE" ? "destructive" :
                        "secondary"
                      }
                    >
                      {invoice.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Client</DialogTitle>
            <DialogDescription>
              Are you sure? This will permanently delete {client.name} and all associated data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDelete(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
