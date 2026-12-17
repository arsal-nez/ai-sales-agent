import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { runAgent } from "@/lib/agent/orchestrator";

const inboundSchema = z.object({
  from: z.string(),
  body: z.string().min(1).max(5000),
  channel: z.enum(["WHATSAPP", "SMS"]),
  leadId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = inboundSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { from, body, channel, leadId: providedLeadId } = parsed.data;

    let leadId = providedLeadId;
    if (!leadId) {
      const existing = await prisma.lead.findFirst({
        where: { phone: from },
      });
      if (existing) {
        leadId = existing.id;
      } else {
        const lead = await prisma.lead.create({
          data: {
            name: `${channel} User`,
            email: `${from.replace(/\+/g, "")}@${channel.toLowerCase()}.inbound`,
            phone: from,
            source: "API",
          },
        });
        leadId = lead.id;
        await prisma.leadState.create({ data: { leadId: lead.id } });
        await prisma.event.create({
          data: {
            leadId: lead.id,
            type: "LEAD_CREATED",
            payload: { source: channel, phone: from },
          },
        });
      }
    }

    let conv = await prisma.conversation.findFirst({
      where: { leadId, status: "ACTIVE" },
      orderBy: { startedAt: "desc" },
    });

    if (!conv) {
      conv = await prisma.conversation.create({
        data: { leadId, channel: channel.toLowerCase() },
      });
    }

    await prisma.message.create({
      data: { conversationId: conv.id, role: "USER", content: body },
    });

    const response = await runAgent(leadId, conv.id, body);

    await prisma.message.create({
      data: { conversationId: conv.id, role: "ASSISTANT", content: response.content },
    });

    return NextResponse.json({
      reply: response.content,
      leadId,
      conversationId: conv.id,
      channel,
    });
  } catch (error) {
    console.error("Inbound webhook error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
