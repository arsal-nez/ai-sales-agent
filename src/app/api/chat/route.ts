import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { runAgent } from "@/lib/agent/orchestrator";
import { rateLimit } from "@/lib/rate-limit";

const chatSchema = z.object({
  message: z.string().min(1).max(5000),
  leadId: z.string().nullish().transform((v) => v ?? undefined),
  conversationId: z.string().nullish().transform((v) => v ?? undefined),
  name: z.string().min(1).max(100).nullish().transform((v) => v ?? undefined),
  email: z.string().email().nullish().transform((v) => v ?? undefined),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
    const { allowed } = await rateLimit(ip, 30, 60_000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { message, name, email } = parsed.data;
    let { leadId, conversationId } = parsed.data;

    // Create or find lead
    if (!leadId && email) {
      const existing = await prisma.lead.findUnique({ where: { email } });
      if (existing) {
        leadId = existing.id;
      } else {
        const lead = await prisma.lead.create({
          data: {
            name: name ?? "Anonymous",
            email,
            source: "WEB_CHAT",
          },
        });
        leadId = lead.id;

        await prisma.leadState.create({
          data: { leadId: lead.id },
        });

        await prisma.event.create({
          data: {
            leadId: lead.id,
            type: "LEAD_CREATED",
            payload: { source: "web_chat", name, email },
          },
        });
      }
    }

    if (!leadId) {
      // Create anonymous lead
      const anonEmail = `anon_${Date.now()}@chat.skillsprint.com`;
      const lead = await prisma.lead.create({
        data: {
          name: name ?? "Visitor",
          email: anonEmail,
          source: "WEB_CHAT",
        },
      });
      leadId = lead.id;
      await prisma.leadState.create({ data: { leadId: lead.id } });
    }

    // Create or continue conversation
    if (!conversationId) {
      const activeConv = await prisma.conversation.findFirst({
        where: { leadId, status: "ACTIVE" },
        orderBy: { startedAt: "desc" },
      });

      if (activeConv) {
        conversationId = activeConv.id;
      } else {
        const conv = await prisma.conversation.create({
          data: { leadId, channel: "web_chat" },
        });
        conversationId = conv.id;

        await prisma.event.create({
          data: {
            leadId,
            type: "CONVERSATION_STARTED",
            payload: { conversationId: conv.id, channel: "web_chat" },
          },
        });
      }
    }

    // Store user message
    await prisma.message.create({
      data: {
        conversationId,
        role: "USER",
        content: message,
      },
    });

    // Run agent
    const agentResponse = await runAgent(leadId, conversationId, message);

    // Store assistant response
    await prisma.message.create({
      data: {
        conversationId,
        role: "ASSISTANT",
        content: agentResponse.content,
      },
    });

    // Store tool call events (non-blocking)
    for (const tc of agentResponse.toolCalls) {
      prisma.message.create({
        data: {
          conversationId,
          role: "TOOL",
          content: tc.result,
          toolName: tc.name,
          toolArgs: tc.args as never,
          toolResult: JSON.parse(tc.result) as never,
        },
      }).catch(() => {});
    }

    return NextResponse.json({
      message: agentResponse.content,
      leadId,
      conversationId,
      toolsUsed: agentResponse.toolCalls.map((tc) => tc.name),
    });
  } catch (error) {
    console.error("Chat API error:", error);

    // Deterministic fallback for model failures
    if (
      error instanceof Error &&
      (error.message.includes("All models failed") || error.message.includes("API"))
    ) {
      return NextResponse.json({
        message:
          "I'm experiencing a temporary issue connecting to my AI backend. Please try again in a moment, or you can reach our team directly at support@skillsprint.com. We're here to help!",
        error: "model_unavailable",
        fallback: true,
      });
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
