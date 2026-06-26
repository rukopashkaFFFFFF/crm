import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { content, taskId, projectId, isInternal } = await request.json()
  if (!content?.trim()) return NextResponse.json({ error: "Content required" }, { status: 400 })

  const comment = await db.comment.create({
    data: {
      content,
      authorId: session.user.id,
      taskId: taskId || null,
      projectId: projectId || null,
      isInternal: isInternal || false,
    },
    include: {
      author: { select: { id: true, name: true, image: true } },
    },
  })

  if (!isInternal) {
    const mentions = content.match(/@(\w+\s?\w+)/g) || []
    for (const mention of mentions) {
      const name = mention.slice(1).trim()
      const mentionedUser = await db.user.findFirst({
        where: { name: { contains: name, mode: "insensitive" } },
      })
      if (mentionedUser && mentionedUser.id !== session.user.id) {
        await db.notification.create({
          data: {
            userId: mentionedUser.id,
            title: "You were mentioned",
            message: `${session.user.name} mentioned you in a comment`,
            type: "INFO",
            link: taskId ? `/dashboard/projects/${projectId || ""}?task=${taskId}` : `/dashboard/projects/${projectId || ""}`,
          },
        })
      }
    }
  }

  return NextResponse.json(comment)
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const taskId = searchParams.get("taskId")
  const projectId = searchParams.get("projectId")

  const where: Record<string, any> = { deletedAt: null }
  if (taskId) where.taskId = taskId
  if (projectId) where.projectId = projectId

  const comments = await db.comment.findMany({
    where,
    include: { author: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: "asc" },
    take: 100,
  })

  return NextResponse.json(comments)
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const commentId = searchParams.get("id")
  if (!commentId) return NextResponse.json({ error: "Comment ID required" }, { status: 400 })

  const { content } = await request.json()
  if (!content?.trim()) return NextResponse.json({ error: "Content required" }, { status: 400 })

  const comment = await db.comment.findUnique({ where: { id: commentId } })
  if (!comment || comment.authorId !== session.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 403 })

  const updated = await db.comment.update({
    where: { id: commentId },
    data: { content },
    include: { author: { select: { id: true, name: true, image: true } } },
  })

  return NextResponse.json(updated)
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const commentId = searchParams.get("id")
  if (!commentId) return NextResponse.json({ error: "Comment ID required" }, { status: 400 })

  const comment = await db.comment.findUnique({ where: { id: commentId } })
  if (!comment || comment.authorId !== session.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 403 })

  await db.comment.update({
    where: { id: commentId },
    data: { deletedAt: new Date() },
  })

  return NextResponse.json({ success: true })
}
