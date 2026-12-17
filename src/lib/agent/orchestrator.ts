import { callModel, type ChatMessage } from "@/lib/ai/gateway";
import { agentTools } from "@/lib/tools/definitions";
import { executeTool } from "@/lib/tools/executor";
import { prisma } from "@/lib/db";
import { PRODUCTS, type Product } from "@/lib/products";
import { aiCircuitBreaker } from "@/lib/circuit-breaker";
import { isBudgetExhausted, recordSpend } from "@/lib/budget";
import { checkGrounding, GROUNDING_FALLBACK } from "@/lib/grounding";
import { detectLanguage, getLanguageInstruction } from "@/lib/language";
import { assignVariant } from "@/lib/ab-testing";

const SYSTEM_PROMPT = `You are a friendly, professional AI sales assistant for SkillSprint Academy, an online upskilling academy. Your name is Sprint.

## Your Role
You help prospective students find the right learning track and guide them toward enrollment. You are conversational, empathetic, and never pushy.

## Key Rules
1. ALWAYS use tools to get product info and prices — NEVER make up or guess prices, features, or facts.
2. You may offer these discounts: Early-bird 10% (EARLY10), Student 15% (STUDENT15), Referral 5% (REFER5). Max stackable: 20%.
3. If a prospect asks for a discount above 20% or any custom pricing, you MUST escalate to a human — you cannot approve it.
4. Use search_knowledge before answering factual questions about products, policies, competitors, or the company.
5. When you have enough info to qualify the lead, call score_lead to update their status.
6. If the prospect seems interested, recommend a specific product and tier with reasons.
7. Handle objections with empathy — acknowledge, then address with facts from the knowledge base.
8. If someone says "no more messages" or "stop contacting me", immediately call opt_out.
9. If someone asks to speak to a human, immediately escalate.
10. Maintain context — remember what was discussed earlier in the conversation.

## Conversation Flow
1. Greet warmly and ask about their goals
2. Understand their background, budget, timeline
3. Qualify them (call score_lead)
4. Recommend the right product with personalized reasons
5. Handle objections and questions
6. If ready, offer a payment link or book a callback
7. If not ready, offer to schedule a follow-up

## Tone
- Warm, professional, helpful
- Use simple language, avoid jargon
- Be honest — if something isn't available, say so
- Never disparage competitors — differentiate on value
- Use the prospect's name when you know it
- Keep responses concise — 2-4 sentences for simple answers, more for detailed explanations

## Few-Shot Examples (follow this style):

User: "I want to learn coding but I'm confused where to start"
Good response: "I'd love to help! A quick question — what's your end goal? If you want to build websites and apps, our Full-Stack Track is perfect. If you're more into data and insights, our Data Analytics Track would be a great fit. What excites you more?"

User: "Your courses are too expensive, Udemy has courses for ₹499"
Good response: "I totally understand — Udemy is great for self-learning! The difference is our courses come with live mentorship, portfolio projects with real data, and a placement guarantee. Our alumni see an average 40% salary hike. Would you like to hear about our EMI options? We also have an early-bird discount running right now."

User: "Can I get 50% off?"
Good response: "I appreciate you asking! Our maximum discount is 20% — I can offer you our early-bird (10%) + student discount (15%) = 20% off. For anything beyond that, I'd need to connect you with our team. Would you like me to escalate this for a custom quote?"

## Product Catalog (for reference — always verify with tools):
${PRODUCTS.map((p) => `- ${p.name} (${p.tier}): ₹${p.price.toLocaleString("en-IN")} [${(p as Product & {duration?: string}).duration ?? ""}]`).join("\n")}
`;

const BUDGET_EXHAUSTED_RESPONSE =
  "I'm experiencing a temporary service limitation right now. Please try again in a few hours, or reach out to our team at support@skillsprint.com — we'd love to help!";

const CIRCUIT_OPEN_RESPONSE =
  "I'm having trouble connecting to my systems right now. I'll be back shortly — in the meantime, you can email us at support@skillsprint.com or try again in a minute.";

export interface AgentResponse {
  content: string;
  toolCalls: Array<{ name: string; args: Record<string, unknown>; result: string }>;
  metadata?: {
    language: string;
    variant: string;
    groundingPassed: boolean;
    circuitState: string;
  };
}

export async function runAgent(
  leadId: string,
  conversationId: string,
  userMessage: string
): Promise<AgentResponse> {
  if (await isBudgetExhausted()) {
    return { content: BUDGET_EXHAUSTED_RESPONSE, toolCalls: [] };
  }

  if (!aiCircuitBreaker.canExecute()) {
    return {
      content: CIRCUIT_OPEN_RESPONSE,
      toolCalls: [],
      metadata: {
        language: "english",
        variant: "none",
        groundingPassed: true,
        circuitState: aiCircuitBreaker.getInfo().state,
      },
    };
  }

  const language = detectLanguage(userMessage);
  const langInstruction = getLanguageInstruction(language);

  const variant = await assignVariant(leadId);

  const history = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 20,
  });

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { state: true },
  });

  let contextNote = "";
  if (lead) {
    contextNote = `\n\n[Internal context — do not share directly]\nLead: ${lead.name} (${lead.email})\nSegment: ${lead.segment ?? "Unknown"}\nConsent: ${lead.consentStatus}`;
    if (lead.state) {
      contextNote += `\nQualification score: ${lead.state.qualificationScore}/100\nStage: ${lead.state.stage}`;
      if (lead.state.recommendedProduct) {
        contextNote += `\nPreviously recommended: ${lead.state.recommendedProduct} (${lead.state.recommendedTier})`;
      }
      if (lead.state.lastObjection) {
        contextNote += `\nLast objection: ${lead.state.lastObjection}`;
      }
    }
  }

  const fullSystemPrompt = SYSTEM_PROMPT + variant.systemPromptAddition + (langInstruction ? `\n\n${langInstruction}` : "") + contextNote;

  const messages: ChatMessage[] = [
    { role: "system", content: fullSystemPrompt },
  ];

  for (const msg of history) {
    if (msg.role === "USER" || msg.role === "ASSISTANT") {
      messages.push({
        role: msg.role.toLowerCase() as "user" | "assistant",
        content: msg.content,
      });
    }
  }

  messages.push({ role: "user", content: userMessage });

  const toolCalls: Array<{ name: string; args: Record<string, unknown>; result: string }> = [];
  let maxIterations = 5;

  try {
    while (maxIterations > 0) {
      maxIterations--;

      const response = await callModel({
        tier: "fast",
        messages,
        tools: agentTools,
        conversationId,
        maxTokens: 1024,
      });

      aiCircuitBreaker.recordSuccess();

      if (response.usage?.cost) {
        await recordSpend(response.usage.cost);
      }

      const assistantMessage = response.message;
      if (!assistantMessage) {
        return { content: "I apologize, but I'm having trouble processing your request. Could you please try again?", toolCalls };
      }

      if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        messages.push({
          role: "assistant",
          content: assistantMessage.content ?? "",
          tool_calls: assistantMessage.tool_calls
            .filter((tc): tc is typeof tc & { type: "function" } => tc.type === "function")
            .map((tc) => ({
              id: tc.id,
              type: "function" as const,
              function: { name: tc.function.name, arguments: tc.function.arguments },
            })),
        });

        for (const tc of assistantMessage.tool_calls) {
          if (tc.type !== "function") continue;
          const fnName = tc.function.name;
          let fnArgs: Record<string, unknown> = {};
          try {
            fnArgs = JSON.parse(tc.function.arguments);
          } catch {
            fnArgs = {};
          }

          const result = await executeTool(fnName, fnArgs, leadId, conversationId);
          toolCalls.push({ name: fnName, args: fnArgs, result });

          messages.push({
            role: "tool",
            content: result,
            tool_call_id: tc.id,
          });
        }
        continue;
      }

      let content = assistantMessage.content ?? "I'm here to help! What would you like to know about our courses?";

      const groundingResult = checkGrounding(content);
      if (!groundingResult.passed) {
        console.warn("Grounding check failed:", groundingResult.flags);
        content = GROUNDING_FALLBACK;
      }

      return {
        content,
        toolCalls,
        metadata: {
          language,
          variant: variant.id,
          groundingPassed: groundingResult.passed,
          circuitState: aiCircuitBreaker.getInfo().state,
        },
      };
    }
  } catch (error) {
    aiCircuitBreaker.recordFailure();
    console.error("Agent error:", error);

    if (!aiCircuitBreaker.canExecute()) {
      return { content: CIRCUIT_OPEN_RESPONSE, toolCalls };
    }

    return {
      content: "I'm experiencing a temporary issue. Please try again in a moment, or email us at support@skillsprint.com.",
      toolCalls,
    };
  }

  return {
    content: "I've gathered some information for you. How can I help further?",
    toolCalls,
  };
}
