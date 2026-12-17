import { prisma } from "@/lib/db";
import { getEmbedding, callModel } from "./gateway";
import type { SearchResult } from "./rag";

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, nA = 0, nB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    nA += a[i] * a[i];
    nB += b[i] * b[i];
  }
  return nA === 0 || nB === 0 ? 0 : dot / (Math.sqrt(nA) * Math.sqrt(nB));
}

function bm25Score(query: string, document: string, k1 = 1.5, b = 0.75): number {
  const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);
  const docTerms = document.toLowerCase().split(/\s+/);
  const docLen = docTerms.length;
  const avgDocLen = 200;

  const tf = new Map<string, number>();
  for (const term of docTerms) {
    tf.set(term, (tf.get(term) ?? 0) + 1);
  }

  let score = 0;
  for (const term of queryTerms) {
    const termFreq = tf.get(term) ?? 0;
    if (termFreq === 0) continue;
    const idf = Math.log(1 + 1 / (termFreq + 0.5));
    const tfNorm = (termFreq * (k1 + 1)) / (termFreq + k1 * (1 - b + b * (docLen / avgDocLen)));
    score += idf * tfNorm;
  }
  return score;
}

async function reRankWithLLM(
  query: string,
  candidates: SearchResult[],
  topK: number
): Promise<SearchResult[]> {
  if (candidates.length <= topK) return candidates;

  const numbered = candidates
    .map((c, i) => `[${i}] ${c.title}: ${c.content.slice(0, 200)}`)
    .join("\n\n");

  const response = await callModel({
    tier: "fast",
    messages: [
      {
        role: "system",
        content: "You are a relevance ranker. Given a query and numbered passages, return ONLY the indices of the most relevant passages in order of relevance, as a JSON array of numbers. No explanation.",
      },
      {
        role: "user",
        content: `Query: "${query}"\n\nPassages:\n${numbered}\n\nReturn the top ${topK} most relevant passage indices as a JSON array:`,
      },
    ],
    temperature: 0,
    maxTokens: 100,
  });

  try {
    const content = response.message?.content ?? "[]";
    const match = content.match(/\[[\d,\s]+\]/);
    if (match) {
      const indices: number[] = JSON.parse(match[0]);
      return indices
        .filter(i => i >= 0 && i < candidates.length)
        .slice(0, topK)
        .map(i => candidates[i]);
    }
  } catch {}

  return candidates.slice(0, topK);
}

export async function advancedSearch(
  query: string,
  topK: number = 3,
  useReRanking: boolean = true
): Promise<SearchResult[]> {
  const chunks = await prisma.knowledgeChunk.findMany();
  if (chunks.length === 0) return [];

  const hasEmbeddings = chunks.some(c => c.embedding.length > 0);

  const scored = await Promise.all(
    chunks.map(async (chunk) => {
      const text = `${chunk.title} ${chunk.content}`;

      let semanticScore = 0;
      if (hasEmbeddings) {
        const queryEmb = await getEmbedding(query);
        semanticScore = cosineSimilarity(queryEmb, chunk.embedding);
      }

      const keywordScore = bm25Score(query, text);

      const hybridScore = hasEmbeddings
        ? 0.6 * semanticScore + 0.4 * (keywordScore / Math.max(keywordScore, 1))
        : keywordScore;

      return {
        id: chunk.id,
        source: chunk.source,
        title: chunk.title,
        content: chunk.content,
        score: hybridScore,
      };
    })
  );

  scored.sort((a, b) => b.score - a.score);
  const candidates = scored.slice(0, Math.min(10, scored.length)).filter(r => r.score > 0);

  if (useReRanking && candidates.length > topK) {
    return reRankWithLLM(query, candidates, topK);
  }

  return candidates.slice(0, topK);
}
