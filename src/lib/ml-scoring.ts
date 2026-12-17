import { prisma } from "./db";

export interface ScoringFeatures {
  messageCount: number;
  avgResponseLengthChars: number;
  questionsAsked: number;
  budgetMentioned: boolean;
  timelineMentioned: boolean;
  objectionCount: number;
  toolCallCount: number;
  sessionDurationMinutes: number;
  returningVisitor: boolean;
  discountRequested: boolean;
}

export async function extractFeatures(leadId: string): Promise<ScoringFeatures> {
  const conversations = await prisma.conversation.findMany({
    where: { leadId },
    include: { messages: true },
  });

  const allMessages = conversations.flatMap(c => c.messages);
  const userMessages = allMessages.filter(m => m.role === "USER");
  const toolMessages = allMessages.filter(m => m.role === "TOOL");

  const allText = userMessages.map(m => m.content).join(" ").toLowerCase();

  const questionMarks = (allText.match(/\?/g) ?? []).length;
  const budgetKeywords = ["budget", "price", "cost", "afford", "expensive", "cheap", "paisa", "rupee", "kitna"];
  const timelineKeywords = ["when", "start", "deadline", "soon", "urgent", "immediately", "jaldi"];
  const objectionKeywords = ["but", "however", "not sure", "think about", "competitor", "coursera", "too much", "expensive"];

  let sessionMinutes = 0;
  if (allMessages.length >= 2) {
    const first = allMessages[0].createdAt.getTime();
    const last = allMessages[allMessages.length - 1].createdAt.getTime();
    sessionMinutes = (last - first) / 60_000;
  }

  return {
    messageCount: userMessages.length,
    avgResponseLengthChars: userMessages.length > 0
      ? userMessages.reduce((s, m) => s + m.content.length, 0) / userMessages.length
      : 0,
    questionsAsked: questionMarks,
    budgetMentioned: budgetKeywords.some(k => allText.includes(k)),
    timelineMentioned: timelineKeywords.some(k => allText.includes(k)),
    objectionCount: objectionKeywords.filter(k => allText.includes(k)).length,
    toolCallCount: toolMessages.length,
    sessionDurationMinutes: sessionMinutes,
    returningVisitor: conversations.length > 1,
    discountRequested: allText.includes("discount") || allText.includes("off") || allText.includes("code"),
  };
}

export function predictConversion(features: ScoringFeatures): {
  score: number;
  confidence: number;
  topFactors: string[];
} {
  const weights = {
    messageCount: 3.5,
    avgResponseLength: 0.02,
    questionsAsked: 4.0,
    budgetMentioned: 8.0,
    timelineMentioned: 10.0,
    objectionHandled: -2.0,
    toolCalls: 2.0,
    sessionDuration: 0.5,
    returningVisitor: 12.0,
    discountRequested: 6.0,
  };

  let raw = 10;
  const factors: Array<{ name: string; contribution: number }> = [];

  const msgScore = Math.min(features.messageCount, 10) * weights.messageCount;
  raw += msgScore;
  if (msgScore > 5) factors.push({ name: "Active conversation", contribution: msgScore });

  const respScore = Math.min(features.avgResponseLengthChars / 50, 5) * weights.avgResponseLength * 100;
  raw += respScore;

  const qScore = Math.min(features.questionsAsked, 5) * weights.questionsAsked;
  raw += qScore;
  if (qScore > 8) factors.push({ name: "High question engagement", contribution: qScore });

  if (features.budgetMentioned) {
    raw += weights.budgetMentioned;
    factors.push({ name: "Budget discussion", contribution: weights.budgetMentioned });
  }

  if (features.timelineMentioned) {
    raw += weights.timelineMentioned;
    factors.push({ name: "Timeline urgency", contribution: weights.timelineMentioned });
  }

  raw += features.objectionCount * weights.objectionHandled;

  const toolScore = Math.min(features.toolCallCount, 8) * weights.toolCalls;
  raw += toolScore;

  raw += Math.min(features.sessionDurationMinutes, 30) * weights.sessionDuration;

  if (features.returningVisitor) {
    raw += weights.returningVisitor;
    factors.push({ name: "Returning visitor", contribution: weights.returningVisitor });
  }

  if (features.discountRequested) {
    raw += weights.discountRequested;
    factors.push({ name: "Discount interest (buying signal)", contribution: weights.discountRequested });
  }

  const score = Math.max(0, Math.min(100, raw));
  const confidence = Math.min(0.95, 0.4 + features.messageCount * 0.05);

  factors.sort((a, b) => b.contribution - a.contribution);

  return {
    score: Math.round(score),
    confidence: Math.round(confidence * 100) / 100,
    topFactors: factors.slice(0, 3).map(f => f.name),
  };
}
