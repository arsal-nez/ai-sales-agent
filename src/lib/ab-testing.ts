import { getRedis } from "./redis";

export interface PromptVariant {
  id: string;
  name: string;
  systemPromptAddition: string;
  weight: number;
}

const VARIANTS: PromptVariant[] = [
  {
    id: "control",
    name: "Control (Default)",
    systemPromptAddition: "",
    weight: 50,
  },
  {
    id: "urgency",
    name: "Urgency Framing",
    systemPromptAddition:
      "\n\n## Additional Instruction\nWhen appropriate, create gentle urgency by mentioning limited cohort seats, upcoming batch start dates, or early-bird deadline. Never fabricate scarcity — only use real constraints from the knowledge base.",
    weight: 25,
  },
  {
    id: "social_proof",
    name: "Social Proof Emphasis",
    systemPromptAddition:
      "\n\n## Additional Instruction\nWeave in social proof naturally: mention placement rates, alumni success stories, and community size when relevant. Use phrases like 'many of our students who had similar concerns...' to normalize objections.",
    weight: 25,
  },
];

export function getVariants(): PromptVariant[] {
  return VARIANTS;
}

export async function assignVariant(leadId: string): Promise<PromptVariant> {
  const redis = getRedis();
  const cacheKey = `ab:${leadId}`;

  if (redis) {
    try {
      const cached = await redis.get<string>(cacheKey);
      if (cached) {
        const variant = VARIANTS.find(v => v.id === cached);
        if (variant) return variant;
      }
    } catch {}
  }

  const totalWeight = VARIANTS.reduce((sum, v) => sum + v.weight, 0);
  let random = Math.random() * totalWeight;
  let selected = VARIANTS[0];

  for (const variant of VARIANTS) {
    random -= variant.weight;
    if (random <= 0) {
      selected = variant;
      break;
    }
  }

  if (redis) {
    try {
      await redis.set(cacheKey, selected.id, { ex: 86400 * 30 });
    } catch {}
  }

  return selected;
}

export async function recordConversion(leadId: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;

  try {
    const variantId = await redis.get<string>(`ab:${leadId}`);
    if (!variantId) return;
    await redis.incr(`ab:conversions:${variantId}`);
  } catch {}
}

export async function getVariantStats(): Promise<
  Array<{ id: string; name: string; conversations: number; conversions: number; rate: number }>
> {
  const redis = getRedis();
  if (!redis) return VARIANTS.map(v => ({ id: v.id, name: v.name, conversations: 0, conversions: 0, rate: 0 }));

  try {
    const stats = await Promise.all(
      VARIANTS.map(async (v) => {
        const convos = (await redis.get<number>(`ab:conversations:${v.id}`)) ?? 0;
        const conversions = (await redis.get<number>(`ab:conversions:${v.id}`)) ?? 0;
        return {
          id: v.id,
          name: v.name,
          conversations: convos,
          conversions,
          rate: convos > 0 ? conversions / convos : 0,
        };
      })
    );
    return stats;
  } catch {
    return VARIANTS.map(v => ({ id: v.id, name: v.name, conversations: 0, conversions: 0, rate: 0 }));
  }
}
