import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { content, taskId, projectId } = await request.json()
  if (!content?.trim()) return NextResponse.json({ error: "Content required" }, { status: 400 })

  const comment = await db.comment.create({
    data: {
      content,
      authorId: session.user.id,
      taskId: taskId || null,
      projectId: projectId || null,
    },
    include: {
      author: { select: { id: true, name: true, image: true } },
    },
  })

  return NextResponse.json(comment)
}

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const taskId = searchParams.get("taskId")
  const projectId = searchParams.get("projectId")

  const where: Record<string, any> = {}
  if (taskId) where.taskId = taskId
  if (projectId) where.projectId = projectId

  const comments = await db.comment.findMany({
    where,
    include: { author: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  return NextResponse.json(comments)
}
