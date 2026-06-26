"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2, Send } from "lucide-react"
import { format } from "date-fns"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

function getInitials(name?: string | null) {
  if (!name) return "?"
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
}

interface Props { taskId: string }

export function TaskComments({ taskId }: Props) {
  const [content, setContent] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [comments, setComments] = useState<any[]>([])

  async function handleSubmit() {
    if (!content.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim(), taskId }),
      })
      if (!res.ok) throw new Error("Failed")
      setContent("")
      toast.success("Comment added")
      const newComment = await res.json()
      setComments((prev) => [newComment, ...prev])
    } catch {
      toast.error("Failed to add comment")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Textarea value={content} onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment... (mention @name for team members)" rows={3} className="flex-1" />
      </div>
      <div className="flex justify-end">
        <Button size="sm" onClick={handleSubmit} disabled={submitting || !content.trim()}>
          {submitting ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Send className="mr-2 h-3 w-3" />}
          Send
        </Button>
      </div>

      <div className="space-y-4">
        {comments.map((comment: any) => (
          <div key={comment.id} className="flex gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-[10px]">{getInitials(comment.author?.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{comment.author?.name || "User"}</span>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(comment.createdAt), "MMM d, h:mm a")}
                </span>
              </div>
              <p className="text-sm mt-1">{comment.content}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No comments yet. Be the first!</p>
        )}
      </div>
    </div>
  )
}
