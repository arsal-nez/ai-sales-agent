import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { callModel } from "@/lib/ai/gateway";

export async function POST() {
  try {
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const [
      leadsToday,
      totalLeads,
      conversationsToday,
      totalConversations,
      messagesToday,
      stageBreakdown,
      aiCostsToday,
      aiCostsTotal,
      eventsToday,
      escalationsToday,
      conversionsToday,
      followUpStats,
      lostLeads,
      recentObjCon,
    ] = await Promise.all([
      prisma.lead.count({ where: { createdAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.lead.count(),
      prisma.conversation.count({ where: { startedAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.conversation.count(),
      prisma.message.count({ where: { createdAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.leadState.groupBy({ by: ["stage"], _count: { stage: true } }),
      prisma.aiCall.aggregate({
        where: { createdAt: { gte: dayStart, lt: dayEnd } },
        _sum: { cost: true, totalTokens: true },
        _avg: { latencyMs: true },
        _count: true,
      }),
      prisma.aiCall.aggregate({
        _sum: { cost: true },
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
      prisma.followUp.groupBy({ by: ["status"], _count: { status: true } }),
      prisma.leadState.count({ where: { stage: "LOST" } }),
      prisma.event.findMany({
        where: { type: { in: ["DISCOUNT_REJECTED", "ESCALATION_TRIGGERED"] } },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { lead: { select: { name: true } } },
      }),
    ]);

    const stageMap = Object.fromEntries(
      stageBreakdown.map((s) => [s.stage, s._count.stage])
    );
    const eventMap = Object.fromEntries(
      eventsToday.map((e) => [e.type, e._count.type])
    );
    const followUpMap = Object.fromEntries(
      followUpStats.map((f) => [f.status, f._count.status])
    );

    const conversionRate = totalLeads > 0
      ? (((stageMap["CONVERTED"] ?? 0) / totalLeads) * 100).toFixed(1)
      : "0.0";

    const costPerConversion = (stageMap["CONVERTED"] ?? 0) > 0
      ? ((aiCostsTotal._sum.cost ?? 0) / (stageMap["CONVERTED"] ?? 1)).toFixed(4)
      : "N/A";

    const dataForLLM = `
Daily Sales Report — ${dayStart.toISOString().split("T")[0]}

OVERVIEW:
  New leads today: ${leadsToday} | Total leads: ${totalLeads}
  Conversations today: ${conversationsToday} | Total: ${totalConversations}
  Messages exchanged today: ${messagesToday}
  Conversions today: ${conversionsToday}
  Escalations today: ${escalationsToday}

SALES FUNNEL:
${Object.entries(stageMap).map(([k, v]) => `  ${k}: ${v}`).join("\n")}
  Conversion rate: ${conversionRate}%

AI PERFORMANCE:
  Today: ${aiCostsToday._count} calls, $${(aiCostsToday._sum.cost ?? 0).toFixed(4)} cost, ${Math.round(aiCostsToday._avg.latencyMs ?? 0)}ms avg latency
  All-time: ${aiCostsTotal._count} calls, $${(aiCostsTotal._sum.cost ?? 0).toFixed(4)} total cost, ${Math.round(aiCostsTotal._avg.latencyMs ?? 0)}ms avg latency
  Cost per conversion: $${costPerConversion}

FOLLOW-UP STATUS:
${Object.entries(followUpMap).map(([k, v]) => `  ${k}: ${v}`).join("\n") || "  No follow-ups scheduled"}

LOST LEADS: ${lostLeads}

EVENT BREAKDOWN (TODAY):
${Object.entries(eventMap).map(([k, v]) => `  ${k}: ${v}`).join("\n") || "  No events today"}

RECENT OBJECTIONS/ESCALATIONS:
${recentObjCon.map((e: any) => `  ${e.lead?.name ?? "Unknown"}: ${e.type} at ${e.createdAt.toISOString()}`).join("\n") || "  None"}
`;

    const response = await callModel({
      tier: "reasoning",
      messages: [
        {
          role: "system",
          content: `You are a business intelligence analyst for SkillSprint Academy, an online EdTech upskilling platform.

Write a concise but insightful daily management report. Structure it as:

## Executive Summary
One paragraph with key numbers and the most important trend.

## Sales Funnel Analysis
Analyze the funnel stages, identify bottlenecks, conversion gaps.

## AI Agent Performance
Cost efficiency, latency, task completion quality.

## Key Insights & Patterns
Identify 2-3 non-obvious patterns from the data (e.g., objection clustering, drop-off points, lead quality signals).

## Recommended Actions
3-5 concrete, prioritized actions the sales team should take tomorrow.

## Unit Economics
Cost per lead, cost per conversion, projected ROI at current rates.

Use specific numbers. Be analytical, not just descriptive. Highlight risks and opportunities.`,
        },
        {
          role: "user",
          content: `Generate today's management report:\n${dataForLLM}`,
        },
      ],
      temperature: 0.3,
      maxTokens: 2000,
    });

    const reportContent = response.message?.content ?? "Report generation failed.";

    await prisma.report.create({
      data: {
        type: "daily",
        period: dayStart.toISOString().split("T")[0],
        content: reportContent,
      },
    });

    return NextResponse.json({
      report: reportContent,
      generatedAt: now.toISOString(),
      metrics: {
        totalLeads,
        leadsToday,
        conversionsToday,
        escalationsToday,
        conversionRate: `${conversionRate}%`,
        aiCostToday: `$${(aiCostsToday._sum.cost ?? 0).toFixed(4)}`,
        aiCostTotal: `$${(aiCostsTotal._sum.cost ?? 0).toFixed(4)}`,
        costPerConversion: `$${costPerConversion}`,
      },
    });
  } catch (error) {
    console.error("Report generation error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
