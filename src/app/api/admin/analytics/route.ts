import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalLeads,
      leadsToday,
      leadsByStage,
      totalConversations,
      activeConversations,
      totalMessages,
      aiCosts,
      aiCallsToday,
      followUps,
      eventBreakdown,
      recentEvents,
    ] = await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.leadState.groupBy({ by: ["stage"], _count: { stage: true } }),
      prisma.conversation.count(),
      prisma.conversation.count({ where: { status: "ACTIVE" } }),
      prisma.message.count(),
      prisma.aiCall.aggregate({
        _sum: { cost: true, totalTokens: true },
        _avg: { latencyMs: true, cost: true },
        _count: true,
      }),
      prisma.aiCall.aggregate({
        where: { createdAt: { gte: todayStart } },
        _sum: { cost: true, totalTokens: true },
        _avg: { latencyMs: true },
        _count: true,
      }),
      prisma.followUp.groupBy({ by: ["status"], _count: { status: true } }),
      prisma.event.groupBy({
        by: ["type"],
        _count: { type: true },
        where: { createdAt: { gte: weekAgo } },
      }),
      prisma.event.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { lead: { select: { name: true, email: true } } },
      }),
    ]);

    const funnel = {
      new: 0,
      qualifying: 0,
      qualified: 0,
      pitching: 0,
      negotiating: 0,
      converted: 0,
      lost: 0,
      escalated: 0,
    };
    for (const s of leadsByStage) {
      const key = s.stage.toLowerCase() as keyof typeof funnel;
      if (key in funnel) funnel[key] = s._count.stage;
    }

    const conversionRate =
      totalLeads > 0 ? ((funnel.converted / totalLeads) * 100).toFixed(1) : "0";

    return NextResponse.json({
      overview: {
        totalLeads,
        leadsToday,
        totalConversations,
        activeConversations,
        totalMessages,
        conversionRate: `${conversionRate}%`,
      },
      funnel,
      ai: {
        totalCalls: aiCosts._count,
        totalCost: `$${(aiCosts._sum.cost ?? 0).toFixed(4)}`,
        totalTokens: aiCosts._sum.totalTokens ?? 0,
        avgLatencyMs: Math.round(aiCosts._avg.latencyMs ?? 0),
        avgCostPerCall: `$${(aiCosts._avg.cost ?? 0).toFixed(6)}`,
        today: {
          calls: aiCallsToday._count,
          cost: `$${(aiCallsToday._sum.cost ?? 0).toFixed(4)}`,
          tokens: aiCallsToday._sum.totalTokens ?? 0,
          avgLatencyMs: Math.round(aiCallsToday._avg.latencyMs ?? 0),
        },
      },
      followUps: Object.fromEntries(
        followUps.map((f) => [f.status.toLowerCase(), f._count.status])
      ),
      events: Object.fromEntries(
        eventBreakdown.map((e) => [e.type, e._count.type])
      ),
      recentActivity: recentEvents.map((e) => ({
        id: e.id,
        type: e.type,
        leadName: e.lead?.name ?? "System",
        createdAt: e.createdAt,
      })),
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
