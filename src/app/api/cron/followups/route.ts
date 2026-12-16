import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { callModel } from "@/lib/ai/gateway";

function validateCronSecret(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true; // allow in dev
  return authHeader === `Bearer ${cronSecret}`;
}

export async function GET(request: NextRequest) {
  if (!validateCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();

    // Find due follow-ups for leads who haven't opted out
    const dueFollowUps = await prisma.followUp.findMany({
      where: {
        status: "SCHEDULED",
        scheduledFor: { lte: now },
        lead: { consentStatus: { not: "OPTED_OUT" } },
      },
      include: {
        lead: { include: { state: true } },
      },
      take: 10,
    });

    const results = [];

    for (const followUp of dueFollowUps) {
      try {
        // Double-check consent
        if (followUp.lead.consentStatus === "OPTED_OUT") {
          await prisma.followUp.update({
            where: { id: followUp.id },
            data: { status: "CANCELLED" },
          });
          continue;
        }

        // Generate personalized follow-up message
        const response = await callModel({
          tier: "fast",
          messages: [
            {
              role: "system",
              content:
                "You are Sprint, the AI assistant for SkillSprint Academy. Write a brief, friendly follow-up message for a prospect. Keep it under 3 sentences. Include a specific next step.",
            },
            {
              role: "user",
              content: `Generate a follow-up for ${followUp.lead.name}. Context: ${followUp.context ?? "General interest"}. Stage: ${followUp.lead.state?.stage ?? "NEW"}. Recommended product: ${followUp.lead.state?.recommendedProduct ?? "not yet determined"}.`,
            },
          ],
        });

        const messageContent = response.message?.content ?? "We'd love to continue our conversation!";

        await prisma.followUp.update({
          where: { id: followUp.id },
          data: { status: "SENT", sentAt: now },
        });

        await prisma.event.create({
          data: {
            leadId: followUp.leadId,
            type: "FOLLOWUP_SENT",
            payload: {
              followUpId: followUp.id,
              channel: followUp.channel,
              message: messageContent,
            },
          },
        });

        results.push({
          followUpId: followUp.id,
          leadName: followUp.lead.name,
          status: "sent",
        });
      } catch (error) {
        await prisma.followUp.update({
          where: { id: followUp.id },
          data: { status: "FAILED" },
        });
        results.push({
          followUpId: followUp.id,
          leadName: followUp.lead.name,
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return NextResponse.json({
      processed: results.length,
      results,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("Follow-up cron error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
