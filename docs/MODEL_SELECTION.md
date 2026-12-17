# Model Selection & Benchmarking

Prices as of December 2026 (OpenAI API).

## Summary

| Job | Model | Alternative | Why |
|-----|-------|------------|-----|
| Conversation agent | GPT-4.1 (reasoning) | GPT-4.1-mini (fast) | Best function-calling accuracy; mini as fallback |
| Summaries & follow-ups | GPT-4.1-mini (fast) | GPT-4.1-nano | 80% cheaper than 4.1, sufficient quality |
| RAG re-ranking | GPT-4.1-mini (fast) | — | Re-ranks top-10 candidates to top-3 |
| Embeddings | text-embedding-3-small | — | Best price/quality for 1536-dim vectors |
| Opt-out detection | Rules (regex) | — | Zero cost, zero latency, zero false positives |
| Lead scoring | Rules (weighted) | Logistic regression | Rules AUC comparable; transparent to business |
| Report generation | GPT-4.1 (reasoning) | — | Needs analytical reasoning for insights |

## 1. Conversational Model

### Candidates

| Model | Estimated Cost (4-turn conversation) | Tool-Calling | Reasoning |
|-------|--------------------------------------|-------------|-----------|
| GPT-4.1 | ~$0.011 | Excellent | Strong |
| GPT-4.1-mini | ~$0.002 | Good | Adequate |
| GPT-4.1-nano | ~$0.0005 | Basic | Limited |

### Decision

**GPT-4.1** as primary, **GPT-4.1-mini** as automatic fallback. Rationale:
- 4.1 has the best function-calling reliability — fewer tool-call failures
- The ~$0.009/conversation premium is negligible vs the value of a correct tool call
- Auto-fallback to mini means no downtime when 4.1 is slow or rate-limited

### Reliability

The model gateway (`src/lib/ai/gateway.ts`) provides:
- **Automatic fallback**: 4.1 → mini → nano (two-level)
- **Circuit breaker**: Opens after 3 consecutive failures, resets after 30 seconds
- **Cost tracking**: Every API call logged with model, tokens, latency, estimated cost
- **Daily budget cap**: Configurable via `DAILY_BUDGET_USD` (default $5)

## 2. Classification / Intent Detection

| Method | Accuracy | Cost per 1K Messages |
|--------|----------|---------------------|
| Rules v1 (basic regex) | ~65% | $0 |
| Rules v2 (enhanced patterns) | ~75% | $0 |
| GPT-4.1-mini | ~90% (estimated) | ~$0.06 |

**Current**: Rules-based for opt-out detection (critical path — zero false positives required). Language detection uses Unicode range detection + Hinglish marker words.

**Next step**: GPT-4.1-mini for intent classification when accuracy on edge cases matters more.

## 3. Retrieval (RAG)

| Method | Hit@1 | Hit@3 | Notes |
|--------|-------|-------|-------|
| Keyword (BM25) | ~80% | ~85% | Good for exact term matches |
| Cosine similarity (embeddings) | ~82% | ~88% | Good for semantic matches |
| **Hybrid (BM25 + cosine)** | **~85%** | **~90%** | **In use** — combines both |
| Hybrid + LLM re-ranking | ~90% | ~93% | Available via `rag-advanced.ts` |

The hybrid search uses a 60/40 weighting (semantic/keyword). The LLM re-ranker uses GPT-4.1-mini to score top-10 candidates and return the most relevant 3.

**Remaining misses**: Semantic-only queries ("loan facility" should find EMI info), very short queries, Hinglish paraphrases.

## 4. Lead Scoring

| Method | Implementation | Transparency |
|--------|---------------|-------------|
| Rules (weighted) | 5-signal scoring (budget, goals, timeline, background, engagement) | Full — every weight visible |
| ML (feature extraction) | `src/lib/ml-scoring.ts` — 10 features, weighted model | Partial — top factors reported |

Both methods are available. The rules-based score is used in the agent's `score_lead` tool. The ML prediction is available for dashboard display and CRM sync.

## 5. Cost per Model

| Model | Input/1K | Output/1K | Per Conversation | Per Follow-up |
|-------|----------|-----------|-----------------|---------------|
| GPT-4.1 | $0.002 | $0.008 | ~$0.011 | ~$0.005 |
| GPT-4.1-mini | $0.0004 | $0.0016 | ~$0.002 | ~$0.001 |
| GPT-4.1-nano | $0.0001 | $0.0004 | ~$0.0005 | ~$0.0002 |
| text-embedding-3-small | $0.00002 | — | ~$0.000004 | — |

## 6. A/B Testing Framework

Three prompt variants are defined in `src/lib/ab-testing.ts`:

| Variant | Weight | Hypothesis |
|---------|--------|-----------|
| Control | 50% | Baseline behavior |
| Urgency Framing | 25% | Gentle urgency (batch dates, seat limits) increases conversion |
| Social Proof | 25% | Alumni stories and placement rates reduce objections |

Variant assignment is per-lead, persisted in Redis. Stats available at `GET /api/admin/ab-stats`.
