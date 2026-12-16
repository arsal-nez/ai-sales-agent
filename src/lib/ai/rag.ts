import { prisma } from "@/lib/db";
import { getEmbedding } from "./gateway";

export interface SearchResult {
  id: string;
  source: string;
  title: string;
  content: string;
  score: number;
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function searchKnowledge(
  query: string,
  topK: number = 3
): Promise<SearchResult[]> {
  const chunks = await prisma.knowledgeChunk.findMany();

  // If embeddings are populated, use semantic search
  const hasEmbeddings = chunks.some((c) => c.embedding.length > 0);

  if (hasEmbeddings) {
    const queryEmbedding = await getEmbedding(query);
    const scored = chunks.map((chunk) => ({
      id: chunk.id,
      source: chunk.source,
      title: chunk.title,
      content: chunk.content,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  // Fallback: keyword search
  const queryLower = query.toLowerCase();
  const keywords = queryLower.split(/\s+/).filter((w) => w.length > 2);

  const scored = chunks.map((chunk) => {
    const textLower = (chunk.title + " " + chunk.content).toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (textLower.includes(kw)) score += 1;
    }
    return {
      id: chunk.id,
      source: chunk.source,
      title: chunk.title,
      content: chunk.content,
      score,
    };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).filter((r) => r.score > 0);
}
