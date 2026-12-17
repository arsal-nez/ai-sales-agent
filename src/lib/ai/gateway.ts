import OpenAI from "openai";
import { prisma } from "@/lib/db";

let _openai: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY ?? "" });
  }
  return _openai;
}

export type ModelTier = "reasoning" | "fast" | "embedding";

const MODEL_MAP: Record<ModelTier, string> = {
  reasoning: "gpt-4.1",
  fast: "gpt-4.1-mini",
  embedding: "text-embedding-3-small",
};

const FALLBACK_MAP: Record<ModelTier, string> = {
  reasoning: "gpt-4.1-mini",
  fast: "gpt-4.1-nano",
  embedding: "text-embedding-3-small",
};

const COST_PER_1K: Record<string, { input: number; output: number }> = {
  "gpt-4.1": { input: 0.002, output: 0.008 },
  "gpt-4.1-mini": { input: 0.0004, output: 0.0016 },
  "gpt-4.1-nano": { input: 0.0001, output: 0.0004 },
  "text-embedding-3-small": { input: 0.00002, output: 0 },
};

function estimateCost(
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  const rates = COST_PER_1K[model] ?? { input: 0.002, output: 0.008 };
  return (promptTokens / 1000) * rates.input + (completionTokens / 1000) * rates.output;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_call_id?: string;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }>;
}

export interface GatewayOptions {
  tier: ModelTier;
  messages: ChatMessage[];
  tools?: OpenAI.ChatCompletionTool[];
  temperature?: number;
  maxTokens?: number;
  conversationId?: string;
  stream?: boolean;
}

export async function callModel(options: GatewayOptions) {
  const { tier, messages, tools, temperature = 0.7, maxTokens = 2048, conversationId } = options;
  const model = MODEL_MAP[tier];
  const fallback = FALLBACK_MAP[tier];
  const startTime = Date.now();

  for (const currentModel of [model, fallback]) {
    try {
      const response = await getOpenAI().chat.completions.create({
        model: currentModel,
        messages: messages as OpenAI.ChatCompletionMessageParam[],
        tools: tools && tools.length > 0 ? tools : undefined,
        temperature,
        max_tokens: maxTokens,
      });

      const latencyMs = Date.now() - startTime;
      const usage = response.usage;
      const promptTokens = usage?.prompt_tokens ?? 0;
      const completionTokens = usage?.completion_tokens ?? 0;
      const cost = estimateCost(currentModel, promptTokens, completionTokens);

      prisma.aiCall.create({
        data: {
          conversationId: conversationId ?? null,
          model: currentModel,
          promptTokens,
          completionTokens,
          totalTokens: promptTokens + completionTokens,
          latencyMs,
          cost,
          outcome: response.choices[0]?.finish_reason ?? "unknown",
        },
      }).catch(() => {});

      return {
        message: response.choices[0]?.message,
        model: currentModel,
        usage: { promptTokens, completionTokens, cost, latencyMs },
      };
    } catch (error) {
      if (currentModel === fallback) throw error;
      console.warn(`Model ${currentModel} failed, falling back to ${fallback}:`, error);
    }
  }

  throw new Error("All models failed");
}

export async function callModelStream(options: GatewayOptions) {
  const { tier, messages, tools, temperature = 0.7, maxTokens = 2048 } = options;
  const model = MODEL_MAP[tier];
  const fallback = FALLBACK_MAP[tier];

  for (const currentModel of [model, fallback]) {
    try {
      const stream = await getOpenAI().chat.completions.create({
        model: currentModel,
        messages: messages as OpenAI.ChatCompletionMessageParam[],
        tools: tools && tools.length > 0 ? tools : undefined,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      });
      return { stream, model: currentModel };
    } catch (error) {
      if (currentModel === fallback) throw error;
      console.warn(`Stream: ${currentModel} failed, trying ${fallback}`);
    }
  }

  throw new Error("All models failed for streaming");
}

export async function getEmbedding(text: string): Promise<number[]> {
  const response = await getOpenAI().embeddings.create({
    model: MODEL_MAP.embedding,
    input: text,
  });
  return response.data[0].embedding;
}
