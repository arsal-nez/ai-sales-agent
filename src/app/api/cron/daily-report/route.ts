import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { callModel } from "@/lib/ai/gateway";

function validateCronSecret(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true;
  return authHeader === `Bearer ${cronSecret}`;
}

export async function GET(request: NextRequest) {
  if (!validateCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const [
      leadsToday,
      conversationsToday,
      messagesToday,
      stageBreakdown,
      aiCostsToday,
      eventsToday,
      escalationsToday,
      conversionsToday,
    ] = await Promise.all([
      prisma.lead.count({ where: { createdAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.conversation.count({ where: { startedAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.message.count({ where: { createdAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.leadState.groupBy({ by: ["stage"], _count: { stage: true } }),
      prisma.aiCall.aggregate({
        where: { createdAt: { gte: dayStart, lt: dayEnd } },
        _sum: { cost: true, totalTokens: true },
        _avg: { latencyMs: true },
        _count: true,
      }),
      prisma.event.groupBy({
        by: ["type"],
        _count: { type: true },
        where: { createdAt: { gte: dayStart, lt: dayEnd } },
      }),
      prisma.event.count({
        where: { type: "ESCALATION_TRIGGERED", createdAt: { gte: dayStart, lt: dayEnd } },
      }),
      prisma.event.count({
        where: { type: "PAYMENT_LINK_CREATED", createdAt: { gte: dayStart, lt: dayEnd } },
      }),
    ]);

    const totalLeads = await prisma.lead.count();
    const stageMap = Object.fromEntries(
      stageBreakdown.map((s) => [s.stage, s._count.stage])
    );
    const eventMap = Object.fromEntries(
      eventsToday.map((e) => [e.type, e._count.type])
    );

    const dataForLLM = `
Daily Sales Report Data — ${dayStart.toISOString().split("T")[0]}

NEW LEADS TODAY: ${leadsToday}
TOTAL LEADS: ${totalLeads}
CONVERSATIONS TODAY: ${conversationsToday}
MESSAGES EXCHANGED: ${messagesToday}
CONVERSIONS TODAY: ${conversionsToday}
ESCALATIONS TODAY: ${escalationsToday}

FUNNEL BREAKDOWN:
${Object.entries(stageMap).map(([k, v]) => `  ${k}: ${v}`).join("\n")}

CONVERSION RATE: ${totalLeads > 0 ? (((stageMap["CONVERTED"] ?? 0) / totalLeads) * 100).toFixed(1) : 0}%

AI PERFORMANCE:
  Total calls: ${aiCostsToday._count}
  Total cost: $${(aiCostsToday._sum.cost ?? 0).toFixed(4)}
  Total tokens: ${aiCostsToday._sum.totalTokens ?? 0}
  Avg latency: ${Math.round(aiCostsToday._avg.latencyMs ?? 0)}ms

EVENT BREAKDOWN:
${Object.entries(eventMap).map(([k, v]) => `  ${k}: ${v}`).join("\n") || "  No events today"}
`;

    // Generate AI-written report
    const response = await callModel({
      tier: "reasoning",
      messages: [
        {
          role: "system",
          content: `You are a business intelligence analyst for SkillSprint Academy. Write a concise daily management report. Go beyond restating numbers — provide insights, identify trends, and give 2-3 concrete recommended actions. Format with markdown headers.`,
        },
        {
          role: "user",
          content: `Write today's management report based on this data:\n${dataForLLM}`,
        },
      ],
      temperature: 0.3,
      maxTokens: 1500,
    });

    const reportContent = response.message?.content ?? "Report generation failed.";

    // Save report
    await prisma.report.create({
      data: {
        type: "daily",
        period: dayStart.toISOString().split("T")[0],
        content: reportContent,
      },
    });

    return NextResponse.json({
      report: reportContent,
      data: {
        leadsToday,
        conversationsToday,
        messagesToday,
        conversionsToday,
        escalationsToday,
        aiCosts: {
          calls: aiCostsToday._count,
          cost: `$${(aiCostsToday._sum.cost ?? 0).toFixed(4)}`,
        },
      },
      generatedAt: now.toISOString(),
    });
  } catch (error) {
    console.error("Daily report cron error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
