import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { z } from "zod"

const LandingLeadSchema = z.object({
  externalId: z.string(),
  formSource: z.enum(["quiz", "calculator", "header_cta", "exit_intent", "tariff", "callback", "footer"]),
  contact: z.object({
    name: z.string().min(1),
    phone: z.string().min(1),
    email: z.string().email().optional().or(z.literal("")),
    company: z.string().optional(),
  }),
  project: z.object({
    goal: z.string().optional(),
    type: z.string().optional(),
    niche: z.string().optional(),
    deadline: z.string().optional(),
    budget: z.string().optional(),
    features: z.array(z.string()).optional(),
    comment: z.string().optional(),
  }).optional(),
  calculator: z.object({
    siteType: z.string().optional(),
    pages: z.number().optional(),
    designLevel: z.string().optional(),
    features: z.array(z.string()).optional(),
    urgency: z.string().optional(),
    estimatedPriceMin: z.number().optional(),
    estimatedPriceMax: z.number().optional(),
  }).optional(),
  utmData: z.object({
    utm_source: z.string().optional(),
    utm_medium: z.string().optional(),
    utm_campaign: z.string().optional(),
    referrer: z.string().optional(),
    pageUrl: z.string().optional(),
  }).optional(),
  deviceInfo: z.object({
    userAgent: z.string().optional(),
    screenResolution: z.string().optional(),
    language: z.string().optional(),
    timezone: z.string().optional(),
  }).optional(),
  behaviorData: z.object({
    timeOnPage: z.number().optional(),
    scrollDepth: z.number().optional(),
  }).optional(),
})

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization")
  const token = authHeader?.replace("Bearer ", "")

  if (token !== process.env.LANDING_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const result = LandingLeadSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 422 },
    )
  }

  const data = result.data

  const existing = await db.lead.findUnique({
    where: { externalId: data.externalId },
  })
  if (existing) {
    return NextResponse.json(
      { success: true, leadId: existing.id, duplicate: true },
      { status: 200 },
    )
  }

  let client = null
  if (data.contact.email) {
    client = await db.client.findFirst({
      where: { email: data.contact.email },
    })
  }
  if (!client && data.contact.phone) {
    client = await db.client.findFirst({
      where: { phone: data.contact.phone },
    })
  }
  if (!client) {
    client = await db.client.create({
      data: {
        name: data.contact.company || data.contact.name,
        email: data.contact.email || null,
        phone: data.contact.phone,
        status: "LEAD",
        source: "WEBSITE",
        notes: `Автоматически создан из заявки ${data.externalId} с лендинга`,
      },
    })
  }

  const assignee = await db.user.findFirst({
    where: { role: { in: ["SALES", "PM", "OWNER"] } },
    orderBy: { createdAt: "asc" },
  })

  const siteType = data.project?.type || data.calculator?.siteType || "Сайт"
  const budget = data.project?.budget ||
    (data.calculator?.estimatedPriceMin
      ? `${data.calculator.estimatedPriceMin.toLocaleString("ru-RU")} – ${data.calculator.estimatedPriceMax?.toLocaleString("ru-RU")} ₽`
      : null)

  const title = `${siteType} — ${data.contact.company || data.contact.name}`

  const description = [
    `**Заявка с лендинга ${data.externalId}**`,
    `**Источник формы:** ${data.formSource}`,
    data.project?.goal && `**Цель:** ${data.project.goal}`,
    data.project?.niche && `**Сфера:** ${data.project.niche}`,
    data.project?.deadline && `**Срок:** ${data.project.deadline}`,
    budget && `**Бюджет:** ${budget}`,
    data.project?.features?.length && `**Функционал:** ${data.project.features.join(", ")}`,
    data.project?.comment && `**Комментарий:** ${data.project.comment}`,
    `---`,
    `**Контакт:** ${data.contact.name} | ${data.contact.phone} | ${data.contact.email || "—"}`,
    data.utmData?.utm_source && `**UTM:** ${data.utmData.utm_source} / ${data.utmData.utm_medium} / ${data.utmData.utm_campaign}`,
    data.behaviorData?.timeOnPage && `**Время на сайте:** ${data.behaviorData.timeOnPage} сек, скролл ${data.behaviorData.scrollDepth}%`,
  ].filter(Boolean).join("\n")

  const lead = await db.lead.create({
    data: {
      stage: "NEW",
      value: data.calculator?.estimatedPriceMin || 0,
      probability: 20,
      notes: description,
      externalId: data.externalId,
      source: data.formSource,
      quizAnswers: data.project as any ?? {},
      utmData: data.utmData as any ?? {},
      deviceInfo: data.deviceInfo as any ?? {},
      behaviorData: data.behaviorData as any ?? {},
      clientId: client.id,
    },
  })

  await db.activity.create({
    data: {
      type: "LEAD_CREATED_FROM_LANDING",
      description: `Новая заявка ${data.externalId} с лендинга (${data.formSource})`,
      userId: assignee?.id || client.id,
      clientId: client.id,
      metadata: { externalId: data.externalId, formSource: data.formSource },
    },
  })

  const notifyUsers = await db.user.findMany({
    where: { role: { in: ["SALES", "PM", "OWNER"] } },
  })

  await Promise.all(notifyUsers.map(user =>
    db.notification.create({
      data: {
        userId: user.id,
        title: `🆕 Новая заявка с сайта`,
        message: `${title} — ${data.contact.phone}`,
        type: "INFO",
        link: `/dashboard/leads`,
      },
    })
  ))

  const origin = process.env.LANDING_ORIGIN || "*"

  return NextResponse.json({
    success: true,
    leadId: lead.id,
    externalId: data.externalId,
    message: `Заявка ${data.externalId} принята`,
  }, {
    status: 201,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}

export async function OPTIONS() {
  const origin = process.env.LANDING_ORIGIN || "*"
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}
