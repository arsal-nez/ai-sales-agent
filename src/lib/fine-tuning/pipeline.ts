import { prisma } from "../db";

interface TrainingExample {
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
}

export async function exportTrainingData(
  minScore: number = 60,
  minMessages: number = 4
): Promise<TrainingExample[]> {
  const leads = await prisma.lead.findMany({
    where: {
      state: { qualificationScore: { gte: minScore } },
    },
    include: {
      state: true,
      conversations: {
        include: {
          messages: { orderBy: { createdAt: "asc" } },
        },
      },
    },
  });

  const examples: TrainingExample[] = [];

  for (const lead of leads) {
    for (const conv of lead.conversations) {
      const userAssistantMsgs = conv.messages.filter(
        m => m.role === "USER" || m.role === "ASSISTANT"
      );

      if (userAssistantMsgs.length < minMessages) continue;

      const messages: TrainingExample["messages"] = [
        {
          role: "system",
          content: `You are Sprint, a sales assistant for SkillSprint Academy. Lead: ${lead.name}, Segment: ${lead.segment ?? "unknown"}, Stage: ${lead.state?.stage ?? "NEW"}.`,
        },
      ];

      for (const msg of userAssistantMsgs) {
        messages.push({
          role: msg.role.toLowerCase() as "user" | "assistant",
          content: msg.content,
        });
      }

      examples.push({ messages });
    }
  }

  return examples;
}

export function toJSONL(examples: TrainingExample[]): string {
  return examples.map(e => JSON.stringify(e)).join("\n");
}

export function getFineTuningConfig() {
  return {
    baseModel: "gpt-4.1-mini",
    nEpochs: 3,
    batchSize: 1,
    learningRateMultiplier: 1.8,
    estimatedCostPer1KExamples: 25,
    minExamplesRecommended: 50,
    instructions: [
      "1. Run: POST /api/admin/export-training-data",
      "2. Save the JSONL output to training_data.jsonl",
      "3. Upload: openai api files.create -f training_data.jsonl -p fine-tune",
      "4. Start: openai api fine_tuning.jobs.create -m gpt-4.1-mini -t <file_id>",
      "5. Update MODEL_MAP in src/lib/ai/gateway.ts with the fine-tuned model ID",
    ],
  };
}
