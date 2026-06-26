import { config } from "dotenv"
config({ path: ".env.local" })

import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})

const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding database...")

  // Clean existing data
  await prisma.clientPortalToken.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.activity.deleteMany()
  await prisma.attachment.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.timeEntry.deleteMany()
  await prisma.task.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.estimate.deleteMany()
  await prisma.project.deleteMany()
  await prisma.lead.deleteMany()
  await prisma.client.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.verificationToken.deleteMany()
  await prisma.user.deleteMany()

  // ─── Users ───────────────────────────────────────────────
  const owner = await prisma.user.create({
    data: {
      name: "Alex Mitchell",
      email: "alex@agency.com",
      role: "OWNER",
    },
  })

  const pm = await prisma.user.create({
    data: {
      name: "Sarah Chen",
      email: "sarah@agency.com",
      role: "PM",
    },
  })

  const dev = await prisma.user.create({
    data: {
      name: "Marcus Johnson",
      email: "marcus@agency.com",
      role: "DEVELOPER",
    },
  })

  console.log(`Created ${3} users`)

  // ─── Clients ─────────────────────────────────────────────
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        name: "TechStart Inc.",
        email: "hello@techstart.io",
        phone: "+1-555-0101",
        company: "TechStart Inc.",
        website: "https://techstart.io",
        country: "US",
        notes: "Fast-growing startup in the fintech space. Looking for ongoing development partner.",
        status: "ACTIVE",
        source: "REFERRAL",
        tags: ["startup", "fintech", "high-priority"],
        assignedToId: pm.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "GreenLeaf Media",
        email: "contact@greenleafmedia.com",
        phone: "+1-555-0102",
        company: "GreenLeaf Media LLC",
        website: "https://greenleafmedia.com",
        country: "US",
        notes: "Interested in a full website redesign. Initial meeting scheduled.",
        status: "LEAD",
        source: "WEBSITE",
        tags: ["media", "design"],
        assignedToId: owner.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "BlueOcean Analytics",
        email: "info@blueocean.io",
        phone: "+1-555-0103",
        company: "BlueOcean Analytics",
        website: "https://blueocean.io",
        country: "UK",
        notes: "Long-term client. We built their MVP and now maintaining the platform.",
        status: "ACTIVE",
        source: "REFERRAL",
        tags: ["saas", "data", "long-term"],
        assignedToId: pm.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "Summit Ventures",
        email: "hello@summit.vc",
        company: "Summit Ventures",
        country: "US",
        notes: "Was an active client for 2 years. Project completed, no current engagement.",
        status: "INACTIVE",
        source: "COLD",
        tags: ["vc", "portfolio"],
        assignedToId: null,
      },
    }),
    prisma.client.create({
      data: {
        name: "Peak Performance Coaching",
        email: "team@peakperform.co",
        phone: "+1-555-0105",
        company: "Peak Performance Coaching",
        country: "CA",
        notes: "Churned after the website launch. Did not proceed with planned第二阶段.",
        status: "CHURNED",
        source: "WEBSITE",
          tags: ["coaching", "lost"],
          assignedToId: owner.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "Harbor Solutions",
        email: "info@harbor.solutions",
        phone: "+1-555-0106",
        company: "Harbor Solutions Group",
        country: "US",
        notes: "Qualified lead from existing client referral. Needs custom CRM solution.",
        status: "LEAD",
        source: "REFERRAL",
        tags: ["enterprise", "crm", "warm"],
        assignedToId: pm.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "Atlas Innovations",
        email: "hello@atlasinnovations.com",
        company: "Atlas Innovations Ltd",
        website: "https://atlasinnovations.com",
        country: "DE",
        notes: "Cold outreach converted to active project. Building their SaaS platform.",
        status: "ACTIVE",
        source: "COLD",
        tags: ["saas", "german-market"],
        assignedToId: pm.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "NorthStar Digital",
        email: "studio@northstar.digital",
        phone: "+1-555-0108",
        company: "NorthStar Digital Studio",
        website: "https://northstar.digital",
        country: "US",
        notes: "Creative agency needing a new brand website and portfolio platform.",
        status: "ACTIVE",
        source: "WEBSITE",
        tags: ["creative", "agency", "design"],
        assignedToId: dev.id,
      },
    }),
    prisma.client.create({
      data: {
        name: "RiverRun Studios",
        email: "info@riverrunstudios.com",
        company: "RiverRun Studios",
        country: "UK",
        notes: "Completed a game asset website. No further engagement needed.",
        status: "INACTIVE",
        source: "OTHER",
        tags: ["gaming", "completed"],
        assignedToId: null,
      },
    }),
    prisma.client.create({
      data: {
        name: "GoldenGate Tech",
        email: "partners@goldengate.tech",
        company: "GoldenGate Technologies",
        website: "https://goldengate.tech",
        country: "US",
        notes: "Interested in a enterprise dashboard solution. Decision maker is CTO.",
        status: "LEAD",
        source: "REFERRAL",
        tags: ["enterprise", "dashboard", "high-value"],
        assignedToId: owner.id,
      },
    }),
  ])

  console.log(`Created ${clients.length} clients`)

  // Helper to pick a random client
  const pickClient = () => clients[Math.floor(Math.random() * clients.length)]

  // ─── Leads ────────────────────────────────────────────────
  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        clientId: clients[1].id,
        stage: "CONTACTED",
        value: 45000,
        probability: 40,
        expectedCloseDate: new Date("2026-08-15"),
        notes: "Initial proposal sent. Awaiting feedback on pricing.",
      },
    }),
    prisma.lead.create({
      data: {
        clientId: clients[5].id,
        stage: "PROPOSAL_SENT",
        value: 85000,
        probability: 60,
        expectedCloseDate: new Date("2026-07-30"),
        notes: "Custom CRM solution. Client very interested in our approach.",
      },
    }),
    prisma.lead.create({
      data: {
        clientId: clients[7].id,
        stage: "NEGOTIATION",
        value: 25000,
        probability: 80,
        expectedCloseDate: new Date("2026-07-15"),
        notes: "Scope finalized. Negotiating timeline.",
      },
    }),
    prisma.lead.create({
      data: {
        clientId: clients[9].id,
        stage: "NEGOTIATION",
        value: 120000,
        probability: 70,
        expectedCloseDate: new Date("2026-08-01"),
        notes: "Enterprise dashboard deal. Multiple stakeholders involved.",
      },
    }),
    prisma.lead.create({
      data: {
        clientId: clients[4].id,
        stage: "LOST",
        value: 35000,
        probability: 0,
        expectedCloseDate: new Date("2026-05-01"),
        lostReason: "Budget constraints - client chose a cheaper offshore alternative.",
      },
    }),
  ])

  console.log(`Created ${leads.length} leads`)

  // ─── Projects ────────────────────────────────────────────
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        clientId: clients[0].id,
        name: "E-commerce Platform Redesign",
        description: "Complete redesign and rebuild of the TechStart e-commerce platform using Next.js and Stripe integration.",
        status: "IN_PROGRESS",
        startDate: new Date("2026-05-01"),
        endDate: new Date("2026-09-30"),
        budget: 95000,
        spent: 42000,
        pmId: pm.id,
      },
    }),
    prisma.project.create({
      data: {
        clientId: clients[0].id,
        name: "Mobile App MVP",
        description: "React Native mobile app for TechStart's customer portal.",
        status: "PLANNING",
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-12-31"),
        budget: 65000,
        spent: 0,
        pmId: pm.id,
      },
    }),
    prisma.project.create({
      data: {
        clientId: clients[2].id,
        name: "Data Dashboard MVP",
        description: "Interactive analytics dashboard with real-time data visualization using D3.js and WebSockets.",
        status: "IN_PROGRESS",
        startDate: new Date("2026-04-15"),
        endDate: new Date("2026-08-15"),
        budget: 78000,
        spent: 51000,
        pmId: pm.id,
      },
    }),
    prisma.project.create({
      data: {
        clientId: clients[7].id,
        name: "Brand Website & Portfolio",
        description: "New brand website with portfolio showcase, CMS integration, and blog.",
        status: "REVIEW",
        startDate: new Date("2026-06-01"),
        endDate: new Date("2026-07-30"),
        budget: 32000,
        spent: 28000,
        pmId: pm.id,
      },
    }),
    prisma.project.create({
      data: {
        clientId: clients[6].id,
        name: "SaaS Platform Development",
        description: "Building a B2B SaaS platform with subscription management, team collaboration features, and API.",
        status: "IN_PROGRESS",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-11-30"),
        budget: 180000,
        spent: 95000,
        pmId: pm.id,
      },
    }),
  ])

  console.log(`Created ${projects.length} projects`)

  // ─── Tasks ───────────────────────────────────────────────
  const taskData = [
    // Project 0: E-commerce Platform (10 tasks)
    { projectIdx: 0, title: "Set up Next.js project with TypeScript", status: "DONE", priority: "HIGH", hours: 8 },
    { projectIdx: 0, title: "Implement product listing page with search", status: "DONE", priority: "HIGH", hours: 24 },
    { projectIdx: 0, title: "Build product detail page", status: "DONE", priority: "HIGH", hours: 16 },
    { projectIdx: 0, title: "Implement shopping cart functionality", status: "IN_PROGRESS", priority: "HIGH", hours: 20 },
    { projectIdx: 0, title: "Integrate Stripe payment gateway", status: "TODO", priority: "URGENT", hours: 16 },
    { projectIdx: 0, title: "Build user authentication & profile", status: "IN_PROGRESS", priority: "HIGH", hours: 12 },
    { projectIdx: 0, title: "Create admin dashboard for orders", status: "TODO", priority: "MEDIUM", hours: 20 },
    { projectIdx: 0, title: "Implement order management workflow", status: "TODO", priority: "HIGH", hours: 16 },
    { projectIdx: 0, title: "Write unit tests for core features", status: "TODO", priority: "MEDIUM", hours: 24 },
    { projectIdx: 0, title: "Performance optimization & launch prep", status: "TODO", priority: "LOW", hours: 16 },

    // Project 1: Mobile App MVP (4 tasks)
    { projectIdx: 1, title: "Design app wireframes", status: "TODO", priority: "HIGH", hours: 16 },
    { projectIdx: 1, title: "Set up React Native project structure", status: "TODO", priority: "HIGH", hours: 8 },
    { projectIdx: 1, title: "Implement navigation & routing", status: "TODO", priority: "HIGH", hours: 12 },
    { projectIdx: 1, title: "Build API integration layer", status: "TODO", priority: "MEDIUM", hours: 20 },

    // Project 2: Data Dashboard (6 tasks)
    { projectIdx: 2, title: "Design database schema for analytics", status: "DONE", priority: "HIGH", hours: 8 },
    { projectIdx: 2, title: "Set up real-time WebSocket connection", status: "DONE", priority: "HIGH", hours: 12 },
    { projectIdx: 2, title: "Build data ingestion pipeline", status: "IN_PROGRESS", priority: "HIGH", hours: 24 },
    { projectIdx: 2, title: "Create chart components with recharts", status: "IN_PROGRESS", priority: "HIGH", hours: 16 },
    { projectIdx: 2, title: "Implement dashboard layout & filters", status: "TODO", priority: "MEDIUM", hours: 20 },
    { projectIdx: 2, title: "Add export functionality (PDF/CSV)", status: "TODO", priority: "LOW", hours: 12 },

    // Project 3: Brand Website (5 tasks)
    { projectIdx: 3, title: "Design homepage hero section", status: "DONE", priority: "HIGH", hours: 8 },
    { projectIdx: 3, title: "Build portfolio grid with filtering", status: "DONE", priority: "HIGH", hours: 16 },
    { projectIdx: 3, title: "Integrate headless CMS (Sanity)", status: "IN_REVIEW", priority: "HIGH", hours: 12 },
    { projectIdx: 3, title: "Implement blog with RSS feed", status: "DONE", priority: "MEDIUM", hours: 10 },
    { projectIdx: 3, title: "Responsive testing & cross-browser fixes", status: "TODO", priority: "HIGH", hours: 8 },

    // Project 4: SaaS Platform (5 tasks)
    { projectIdx: 4, title: "Set up multi-tenant database architecture", status: "DONE", priority: "URGENT", hours: 16 },
    { projectIdx: 4, title: "Implement subscription billing with Stripe", status: "DONE", priority: "HIGH", hours: 24 },
    { projectIdx: 4, title: "Build team invitation & role management", status: "IN_PROGRESS", priority: "HIGH", hours: 20 },
    { projectIdx: 4, title: "Create public API with rate limiting", status: "TODO", priority: "HIGH", hours: 32 },
    { projectIdx: 4, title: "Implement audit logging system", status: "TODO", priority: "MEDIUM", hours: 12 },
  ]

  const tasks = []
  for (const t of taskData) {
    const task = await prisma.task.create({
      data: {
        projectId: projects[t.projectIdx].id,
        assigneeId: t.projectIdx % 2 === 0 ? dev.id : pm.id,
        title: t.title,
        status: t.status as any,
        priority: t.priority as any,
        estimatedHours: t.hours,
        position: 0,
      },
    })
    tasks.push(task)
  }

  console.log(`Created ${tasks.length} tasks`)

  // ─── Time Entries ────────────────────────────────────────
  const timeEntries = []
  for (let i = 0; i < 15; i++) {
    const task = tasks[i % tasks.length]
    const entry = await prisma.timeEntry.create({
      data: {
        taskId: task.id,
        userId: i % 3 === 0 ? dev.id : pm.id,
        description: `Work on ${task.title}`,
        hours: Math.floor(Math.random() * 6) + 1,
        date: new Date(2026, 5, 15 - i),
        billable: i % 4 !== 0,
      },
    })
    timeEntries.push(entry)
  }

  console.log(`Created ${timeEntries.length} time entries`)

  // ─── Comments ────────────────────────────────────────────
  const commentTexts = [
    "Looks great! Let me review the design one more time.",
    "We need to discuss the API changes in the next standup.",
    "Client approved the mockups. Moving forward with implementation.",
    "Found a bug in the payment flow. Need to fix before release.",
    "The performance metrics look much better after the optimization.",
    "Waiting on the client to provide the remaining assets.",
    "Deployed to staging for internal testing.",
    "Updated the documentation with the new endpoints.",
    "Please add error handling for the edge case we discussed.",
    "Code review completed. A few minor suggestions inline.",
    "Design team requested additional iterations on the mobile layout.",
    "Database migration ran successfully on staging.",
    "Third-party API rate limiting is causing issues. Need to implement caching.",
    "Sprint retrospective scheduled for Friday.",
    "Client wants to add two more features to the scope.",
  ]

  const comments = []
  for (let i = 0; i < 12; i++) {
    const comment = await prisma.comment.create({
      data: {
        content: commentTexts[i],
        authorId: i % 3 === 0 ? owner.id : i % 3 === 1 ? pm.id : dev.id,
        projectId: projects[i % projects.length].id,
        isInternal: i % 4 === 0,
      },
    })
    comments.push(comment)
  }

  console.log(`Created ${comments.length} comments`)

  // ─── Invoices ────────────────────────────────────────────
  const invoices = await Promise.all([
    prisma.invoice.create({
      data: {
        clientId: clients[0].id,
        projectId: projects[0].id,
        number: "INV-2026-001",
        status: "PAID",
        subtotal: 15000,
        tax: 1500,
        total: 16500,
        dueDate: new Date("2026-05-15"),
        paidAt: new Date("2026-05-10"),
        lineItems: [
          { description: "E-commerce Platform - Sprint 1", quantity: 1, unitPrice: 12000, total: 12000 },
          { description: "Design System Setup", quantity: 1, unitPrice: 3000, total: 3000 },
        ],
      },
    }),
    prisma.invoice.create({
      data: {
        clientId: clients[0].id,
        projectId: projects[0].id,
        number: "INV-2026-002",
        status: "SENT",
        subtotal: 18000,
        tax: 1800,
        total: 19800,
        dueDate: new Date("2026-07-01"),
        lineItems: [
          { description: "E-commerce Platform - Sprint 2", quantity: 1, unitPrice: 15000, total: 15000 },
          { description: "Stripe Integration", quantity: 1, unitPrice: 3000, total: 3000 },
        ],
      },
    }),
    prisma.invoice.create({
      data: {
        clientId: clients[2].id,
        projectId: projects[2].id,
        number: "INV-2026-003",
        status: "PAID",
        subtotal: 25000,
        tax: 2500,
        total: 27500,
        dueDate: new Date("2026-06-01"),
        paidAt: new Date("2026-05-28"),
        lineItems: [
          { description: "Data Dashboard - Phase 1", quantity: 1, unitPrice: 20000, total: 20000 },
          { description: "WebSocket Infrastructure", quantity: 1, unitPrice: 5000, total: 5000 },
        ],
      },
    }),
    prisma.invoice.create({
      data: {
        clientId: clients[7].id,
        projectId: projects[3].id,
        number: "INV-2026-004",
        status: "OVERDUE",
        subtotal: 12000,
        tax: 1200,
        total: 13200,
        dueDate: new Date("2026-06-15"),
        lineItems: [
          { description: "Website Design - Homepage + 5 pages", quantity: 1, unitPrice: 8000, total: 8000 },
          { description: "CMS Integration", quantity: 1, unitPrice: 4000, total: 4000 },
        ],
      },
    }),
    prisma.invoice.create({
      data: {
        clientId: clients[6].id,
        projectId: projects[4].id,
        number: "INV-2026-005",
        status: "DRAFT",
        subtotal: 45000,
        tax: 4500,
        total: 49500,
        dueDate: new Date("2026-08-01"),
        lineItems: [
          { description: "SaaS Platform - Q3 Development", quantity: 1, unitPrice: 35000, total: 35000 },
          { description: "Infrastructure & DevOps Setup", quantity: 1, unitPrice: 10000, total: 10000 },
        ],
      },
    }),
  ])

  console.log(`Created ${invoices.length} invoices`)

  // ─── Activities ──────────────────────────────────────────
  const activityTypes = [
    "CLIENT_CREATED", "LEAD_UPDATED", "PROJECT_STARTED",
    "TASK_COMPLETED", "INVOICE_SENT", "COMMENT_ADDED",
    "STATUS_CHANGED", "FILE_UPLOADED", "MEETING_SCHEDULED",
  ]

  for (let i = 0; i < 20; i++) {
    const client = pickClient()
    const project = projects[Math.floor(Math.random() * projects.length)]
    await prisma.activity.create({
      data: {
        type: activityTypes[i % activityTypes.length],
        description: `Activity #${i + 1}: ${activityTypes[i % activityTypes.length]} for ${client.name}`,
        userId: i % 2 === 0 ? pm.id : dev.id,
        clientId: client.id,
        projectId: project.id,
        metadata: { source: "seed", timestamp: new Date().toISOString() },
      },
    })
  }

  console.log("Created 20 activities")

  // ─── Notifications ───────────────────────────────────────
  const notifications = await Promise.all([
    prisma.notification.create({
      data: { userId: pm.id, title: "Invoice Overdue", message: "Invoice INV-2026-004 for NorthStar Digital is overdue.", type: "WARNING", link: "/invoices" },
    }),
    prisma.notification.create({
      data: { userId: pm.id, title: "New Lead Assigned", message: "GoldenGate Tech has been assigned to you.", type: "INFO", link: "/clients" },
    }),
    prisma.notification.create({
      data: { userId: dev.id, title: "Task Completed", message: "E-commerce product listing page has been marked done.", type: "SUCCESS", link: "/tasks" },
    }),
    prisma.notification.create({
      data: { userId: owner.id, title: "Project at Risk", message: "SaaS Platform project is behind schedule.", type: "ERROR", link: "/projects" },
    }),
    prisma.notification.create({
      data: { userId: pm.id, title: "Sprint Review", message: "Sprint retrospective scheduled for Friday 3 PM.", type: "INFO", link: "/calendar" },
    }),
  ])

  console.log(`Created ${notifications.length} notifications`)

  // ─── Portal Tokens ───────────────────────────────────────
  await prisma.clientPortalToken.create({
    data: {
      clientId: clients[0].id,
      projectId: projects[0].id,
      token: "tkn_portal_techstart_001",
      expiresAt: new Date("2027-01-01"),
    },
  })

  await prisma.clientPortalToken.create({
    data: {
      clientId: clients[2].id,
      projectId: projects[2].id,
      token: "tkn_portal_blueocean_001",
      expiresAt: new Date("2027-01-01"),
    },
  })

  console.log("Created 2 portal tokens")
  console.log("")
  console.log("✅ Seed completed successfully!")
  console.log(`   ${3} users`)
  console.log(`   ${clients.length} clients`)
  console.log(`   ${leads.length} leads`)
  console.log(`   ${projects.length} projects`)
  console.log(`   ${tasks.length} tasks`)
  console.log(`   ${timeEntries.length} time entries`)
  console.log(`   ${comments.length} comments`)
  console.log(`   ${invoices.length} invoices`)
}

main()
  .catch((e) => {
    console.error("Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
