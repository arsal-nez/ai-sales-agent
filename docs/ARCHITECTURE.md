# System Architecture

## Overview

One Next.js 16.5 application runs the web UI, API routes, agent orchestrator, and scheduled workers. PostgreSQL (Neon serverless) is the data store. All AI calls go through a model gateway with retry, fallback, cost tracking, circuit breaker, and daily budget cap.

## Architecture Diagram

![Architecture](architecture.svg)

## 5-Layer Architecture

### Layer 1: Client Layer
- **Landing Page** — Next.js SSR with embedded chat widget
- **Chat Widget** — React with streaming responses, typing indicators, language auto-detection
- **Sales Dashboard** — Funnel visualization, AI cost tracking, follow-up status, report generation
- **Lead Manager** — Search, stage filters, detail view with conversation history
- **Payment Page** — Test-mode checkout with Suspense wrapper

### Layer 2: API Layer (Next.js Route Handlers)
- `POST /api/chat` — Main conversation endpoint (Zod validated, rate limited)
- `GET /api/leads` — Paginated lead listing with stage filters
- `GET /api/admin/analytics` — Dashboard metrics
- `POST /api/admin/generate-report` — On-demand AI report generation
- `POST /api/webhooks/inbound` — Multi-channel inbound (WhatsApp/SMS)
- `GET /api/admin/eval` — Run offline evaluation suite
- `GET /api/admin/ab-stats` — A/B test variant performance
- `GET /api/admin/export-training-data` — Fine-tuning JSONL export
- `GET /api/cron/followups` — Autonomous follow-up worker (daily 9AM UTC)
- `GET /api/cron/daily-report` — Auto management report (daily 6PM UTC)

### Layer 3: Agent Orchestrator
- **Reasoning loop** — Max 5 iterations per turn
- **11 function-calling tools** — Schema-validated, policy-enforced
- **Grounding check** — Post-generation verification of prices and discounts
- **Language detection** — Auto-detect and respond in user's language
- **A/B testing** — Variant assignment per lead with conversion tracking
- **Circuit breaker** — Opens after 3 consecutive failures, auto-resets after 30s

### Layer 4: Security & Data Retrieval
- **Rate limiting** — Upstash Redis sliding window (30 req/min), in-memory fallback
- **Input validation** — Zod schemas on all API inputs
- **Discount policy** — 20% max enforced in code, auto-escalation on violations
- **Daily budget** — Configurable spend cap (default $5/day), Redis-tracked
- **Contact hours** — 9AM-8PM IST enforcement for outbound messages
- **RAG** — Hybrid BM25 + cosine similarity with LLM re-ranking
- **Consent compliance** — Opt-out immediately cancels all scheduled comms

### Layer 5: Data Layer
- **Neon PostgreSQL** — Serverless, Singapore region
- **Prisma 6 ORM** — 10 models, 9 enums, type-safe queries
- **Event sourcing** — 17 event types, full audit trail
- **AI call logging** — Model, tokens, cost, latency per call

## Request Path

1. **Rate limit check** — Redis sliding window (Upstash) or in-memory fallback
2. **Input validation** — Zod schema enforcement
3. **Budget check** — Daily spend cap; if exhausted, return holding message
4. **Circuit breaker** — If open, return holding message; if half-open, attempt one call
5. **Language detection** — Detect language from user message, inject instruction
6. **A/B variant** — Assign prompt variant (control / urgency / social proof)
7. **Agent loop** — GPT-4.1 with tools, max 5 iterations
8. **Grounding check** — Verify response has no invented prices or unauthorized discounts
9. **Cost tracking** — Log tokens, latency, cost; update daily spend

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| Hard rules in code, not prompt | Discount cap and opt-out cannot be prompt-engineered away |
| Tools bound to one lead | Each tool call carries leadId; no cross-lead data leakage |
| Event sourcing | Every action logged; enables audit trail and analytics |
| Hybrid RAG | BM25 catches exact matches, embeddings catch semantic; LLM re-ranks top candidates |
| In-memory + Redis rate limiting | Works on free tier (in-memory), upgrades seamlessly with Upstash |
| Circuit breaker | Prevents cascading failures when OpenAI API is down |
| Grounding check post-generation | Catches hallucinated prices even when the prompt says not to |
| A/B testing via Redis | Persistent variant assignment survives serverless cold starts |
| Multi-channel simulated delivery | Real webhook endpoints, simulated send; plug in Twilio to go live |

## Scaling Path

1. **Redis** — Already integrated (Upstash); persistent rate limiting and A/B state
2. **Multi-region DB** — Neon supports read replicas
3. **Queue for inbound** — Add a message queue for bursty WhatsApp traffic
4. **Prompt caching** — Cache the system prompt block (saves ~40% input tokens)
5. **Fine-tuned model** — Training pipeline ready; deploy when 500+ conversations collected
