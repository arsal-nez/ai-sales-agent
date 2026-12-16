import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateLeadSummary } from "@/lib/ai/summarize";

const closeSchema = z.object({
  conversationId: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = closeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { conversationId } = parsed.data;

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    // Generate summary
    const summary = await generateLeadSummary(conversationId);

    // Close conversation
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { status: "CLOSED", closedAt: new Date(), summary },
    });

    await prisma.event.create({
      data: {
        leadId: conversation.leadId,
        type: "CONVERSATION_CLOSED",
        payload: { conversationId, summary },
      },
    });

    return NextResponse.json({ conversationId, summary, status: "closed" });
  } catch (error) {
    console.error("Close conversation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
