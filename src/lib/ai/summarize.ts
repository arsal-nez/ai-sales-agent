import { callModel } from "./gateway";
import { prisma } from "@/lib/db";

export async function generateLeadSummary(conversationId: string): Promise<string> {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      lead: { include: { state: true } },
    },
  });

  if (!conversation) return "Conversation not found.";

  const transcript = conversation.messages
    .filter((m) => m.role === "USER" || m.role === "ASSISTANT")
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const response = await callModel({
    tier: "fast",
    messages: [
      {
        role: "system",
        content: `You are a sales analytics assistant. Generate a concise interaction summary from this conversation transcript. Include:
1. Lead disposition (interested/not interested/needs follow-up/converted/escalated)
2. Key intents and needs identified
3. Objections raised and how they were handled
4. Products discussed and recommended
5. Next steps / follow-up recommendation
Keep it under 200 words.`,
      },
      {
        role: "user",
        content: `Lead: ${conversation.lead.name} (${conversation.lead.email})
Segment: ${conversation.lead.segment ?? "Unknown"}
Stage: ${conversation.lead.state?.stage ?? "Unknown"}
Score: ${conversation.lead.state?.qualificationScore ?? 0}/100

Transcript:
${transcript}`,
      },
    ],
    temperature: 0.3,
    conversationId,
  });

  const summary = response.message?.content ?? "Summary generation failed.";

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { summary },
  });

  return summary;
}
