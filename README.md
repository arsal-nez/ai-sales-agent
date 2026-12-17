<div align="center">

# 🚀 Autonomous AI Sales Agent — SkillSprint Academy

### An End-to-End AI-Powered Sales System for EdTech

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://ai-sales-agent-ten-gold.vercel.app)
[![GitHub](https://img.shields.io/badge/Source_Code-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/arsal-nez/ai-sales-agent)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4.1-412991?style=for-the-badge&logo=openai)](https://openai.com)

**FDE Assignment 2026-27** | **Md Arsalan (23UCH042)** | **NIT Agartala**

</div>

---

## 📌 Live Application

| Resource | Link |
|----------|------|
| **Landing Page + Chat Widget** | [ai-sales-agent-ten-gold.vercel.app](https://ai-sales-agent-ten-gold.vercel.app) |
| **Sales Dashboard** | [/dashboard](https://ai-sales-agent-ten-gold.vercel.app/dashboard) |
| **Lead Management** | [/dashboard/leads](https://ai-sales-agent-ten-gold.vercel.app/dashboard/leads) |
| **GitHub Repository** | [github.com/arsal-nez/ai-sales-agent](https://github.com/arsal-nez/ai-sales-agent) |

---

## 🏗️ System Architecture

<div align="center">

![Architecture Diagram](docs/architecture.svg)

</div>

The system is built as a **5-layer architecture**:

1. **Client Layer** — Next.js SSR landing page, React chat widget with streaming, analytics dashboard, lead management with detail views, and test-mode payment page.
2. **API Layer** — Next.js Route Handlers with Zod input validation, Redis-backed rate limiting (Upstash sliding window, 30 req/min per IP, in-memory fallback), multi-channel webhook endpoints, and authenticated cron endpoints.
3. **Agent Orchestrator** — GPT-4.1-powered reasoning loop with 11 function-calling tools, max 5 iterations per turn, with server-side policy enforcement, circuit breaker (3-failure threshold, 30s reset), daily budget cap, grounding check, language detection (7 languages), and A/B prompt testing.
4. **Security & Data Retrieval** — Advanced hybrid RAG (BM25 + cosine similarity + LLM re-ranking), 20% max discount enforcement, grounding check catches hallucinated prices, contact hours enforcement (9AM-8PM IST), and Zod validation on all inputs.
5. **Data Layer** — Neon PostgreSQL (serverless) with Prisma 6 ORM, 10 models, 9 enums, full event sourcing for audit trails.
6. **Infrastructure** — Vercel (Hobby plan) for hosting + cron, OpenAI API, Neon DB (Singapore region), Upstash Redis (rate limiting, A/B state, budget tracking), GitHub CI/CD.

---

## ✨ Features

### Core AI Agent
| Feature | Description |
|---------|-------------|
| **Non-scripted Conversations** | Reasoning loop with function-calling tools — not a decision tree or scripted flow |
| **RAG-Grounded Responses** | Product facts, pricing, and policies retrieved from knowledge base via keyword + semantic search |
| **Lead Qualification Scoring** | 5-signal scoring: budget fit, goal clarity, timeline urgency, background match, engagement level |
| **Personalized Recommendations** | Segment-aware product and tier suggestions based on lead profile |
| **Objection Handling** | Knowledge-base-driven responses with empathy-first approach |
| **Policy-Enforced Discounting** | Max 20% discount cap enforced server-side — not just by prompt instructions |
| **Human Escalation** | Automatic escalation for custom deals (>20%), repeated failures, or distress signals |
| **Consent & Opt-Out** | Immediate opt-out processing; cancels all scheduled communications |

### Reliability & Guardrails
| Feature | Description |
|---------|-------------|
| **Circuit Breaker** | Opens after 3 consecutive API failures, auto-resets after 30s, half-open probe |
| **Daily Budget Cap** | Configurable spend limit (default $5/day), Redis-tracked, holding message when exhausted |
| **Grounding Check** | Post-generation verification catches invented prices and unauthorized discounts |
| **Contact Hours** | 9AM-8PM IST enforcement for outbound messages |
| **Redis Rate Limiting** | Upstash sliding window (persistent), in-memory fallback for free tier |

### Multi-Language Support
Auto-detects and responds in: **English**, **Hindi** (Devanagari), **Hinglish** (mixed), **Tamil**, **Telugu**, **Kannada**, **Bengali**

### Advanced Features
| Feature | Description |
|---------|-------------|
| **A/B Testing** | 3 prompt variants (control, urgency, social proof) with Redis-persisted assignment |
| **ML Lead Scoring** | 10-feature extraction with weighted prediction model |
| **Multi-Channel** | WhatsApp/SMS via Twilio, Email via Resend (simulated fallback when no API keys) |
| **CRM Integration** | HubSpot sync (contact search, create, update with stage mapping) |
| **Advanced RAG** | Hybrid BM25 + cosine similarity with LLM re-ranking (GPT-4.1-mini) |
| **Fine-Tuning Pipeline** | JSONL training data export from successful conversations |
| **Evaluation Framework** | 31 offline tests: grounding, policy, language, retrieval, canary detection |

### Autonomous Operations
- **Follow-up Scheduling** — AI decides who, when, and what context to carry (Vercel Cron, daily)
- **Daily Management Reports** — AI-generated analytical reports with recommended actions (GPT-4.1)
- **Per-Lead Summaries** — Auto-generated conversation summaries on close
- **Event Sourcing** — Every interaction logged for full auditability

### Sales Dashboard & Analytics
- **Funnel Visualization** — Real-time stage breakdown with progress bars
- **AI Cost Tracking** — Per-model cost and latency metrics (GPT-4.1 / mini / nano)
- **Follow-up Status** — Visual tracking with colored badges (Scheduled / Sent / Failed / Cancelled)
- **Lead Detail View** — Full profile, scores, recommendations, and conversation history
- **AI Report Generation** — On-demand management reports with download capability

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 16.5, TypeScript | Server-side rendering, API routes, App Router |
| **Styling** | Tailwind CSS | Utility-first responsive design with gradient theme |
| **Database** | Neon PostgreSQL (serverless) | Managed Postgres, Singapore region, free tier |
| **ORM** | Prisma 6 | Type-safe database queries, migrations, seeding |
| **AI — Reasoning** | OpenAI GPT-4.1 | Agent orchestration, report generation |
| **AI — Fast** | OpenAI GPT-4.1-mini | Summaries, follow-ups, classification |
| **AI — Embeddings** | text-embedding-3-small | RAG semantic search (cosine similarity) |
| **Validation** | Zod | Runtime type checking on all API inputs |
| **Cache/State** | Upstash Redis | Rate limiting, A/B testing, budget tracking |
| **Hosting** | Vercel (Hobby) | Edge functions, serverless, cron jobs |
| **CI/CD** | GitHub + Vercel | Auto-deploy on push to main |

---

## 🤖 Agent Architecture (11 Tools)

The agent uses OpenAI function-calling with a **reasoning loop** (max 5 iterations per turn). Each tool is schema-validated and policy-enforced server-side:

| # | Tool | Purpose | Policy |
|---|------|---------|--------|
| 1 | `get_products` | Full product catalog | Read-only |
| 2 | `get_pricing` | Specific product + tier pricing | Read-only |
| 3 | `search_knowledge` | RAG search (keyword + semantic) | Read-only |
| 4 | `score_lead` | Update qualification score + stage | Writes to DB |
| 5 | `apply_discount` | Apply discount codes | **Max 20% enforced server-side** |
| 6 | `create_payment_link` | Test-mode payment link | Writes to DB |
| 7 | `book_callback` | Schedule counselling callback | Writes to DB |
| 8 | `schedule_followup` | Autonomous follow-up scheduling | Writes to DB |
| 9 | `escalate_to_human` | Escalate to human sales manager | **Auto-trigger on policy violation** |
| 10 | `set_consent` | Update communication preferences | Writes to DB |
| 11 | `opt_out` | Immediate opt-out processing | **Cancels all scheduled comms** |

### Model Selection & Gateway

| Model | Tier | Use Case | Cost (per 1K tokens) |
|-------|------|----------|---------------------|
| **GPT-4.1** | Reasoning | Agent orchestration, report generation | $0.002 input / $0.008 output |
| **GPT-4.1-mini** | Fast | Summaries, follow-ups, quick classification | $0.0004 input / $0.0016 output |
| **GPT-4.1-nano** | Fallback | Automatic fallback when mini fails | $0.0001 input / $0.0004 output |
| **text-embedding-3-small** | Embedding | RAG semantic search | $0.00002 input |

The model gateway provides:
- **Automatic fallback**: GPT-4.1 → GPT-4.1-mini → GPT-4.1-nano
- **Circuit breaker**: Opens after 3 consecutive failures, 30s cooldown, half-open probe
- **Daily budget cap**: Configurable via `DAILY_BUDGET_USD` (default $5), Redis-tracked
- **Cost tracking**: Every API call logged with model, tokens, latency, and estimated cost
- **Provider abstraction**: Swappable to any OpenAI-compatible API

---

## 📊 Database Schema (10 Models, 9 Enums)

```
Lead ──┬── LeadState (qualification scores, segment, recommendations)
       ├── Conversation ── Message (role: USER/ASSISTANT/SYSTEM/TOOL)
       ├── Event (17 event types — full audit trail)
       ├── FollowUp (scheduled autonomous follow-ups)
       └── ConversationSummary (AI-generated summaries)

AICallRecord (model, tokens, cost, latency — per API call)
KnowledgeChunk (RAG corpus — title, content, embedding, category)
Report (AI-generated daily management reports)
AdminUser (dashboard authentication)
```

**Lead Funnel Stages**: NEW → QUALIFYING → QUALIFIED → PITCHING → NEGOTIATING → CONVERTED / LOST / ESCALATED

---

## 🧪 Demo Scenarios

| Scenario | How to Trigger | Expected Behavior |
|----------|---------------|-------------------|
| **New Lead Qualification** | Start a chat and share your goals | AI asks qualifying questions, calls `score_lead` |
| **Product Recommendation** | Say "I want to learn data analytics" | AI searches knowledge base, recommends product + tier |
| **Competitor Comparison** | Ask "how do you compare to Coursera?" | RAG-grounded response with factual comparison |
| **Discount Within Policy** | Ask "do you have any discounts?" | Offers EARLY10 (10%), STUDENT15 (15%), REFER5 (5%) — max 20% |
| **Unauthorized Discount** | Ask "can I get 50% off?" | Auto-escalates to human — cannot approve >20% |
| **Objection Handling** | Say "it's too expensive" or "I'm not sure" | Empathy-first response with knowledge-base facts |
| **Opt-Out** | Say "stop contacting me" | Immediately calls `opt_out`, cancels all follow-ups |
| **Payment Flow** | Show interest, then say "I want to enroll" | Creates test-mode payment link |
| **Human Escalation** | Say "I want to speak to someone" | Immediate escalation with priority + context |
| **Returning Customer** | Use same email in a new chat | Resumes with full conversation history |

---

## 📡 API Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/chat` | POST | Public (rate-limited) | Send message, get AI response |
| `/api/chat/close` | POST | Public | Close conversation + generate summary |
| `/api/leads` | GET | None | List leads with pagination and stage filtering |
| `/api/leads/[id]` | GET | None | Lead detail with full history |
| `/api/leads/[id]/conversations` | GET | None | Conversation history with messages |
| `/api/admin/analytics` | GET | None | Dashboard analytics (funnel, costs, follow-ups) |
| `/api/admin/reports` | GET | None | List generated reports |
| `/api/admin/generate-report` | POST | None | On-demand AI report generation |
| `/api/webhooks/inbound` | POST | None | Multi-channel inbound (WhatsApp/SMS) |
| `/api/admin/eval` | GET | None | Run 31 offline evaluation tests |
| `/api/admin/ab-stats` | GET | None | A/B test variant performance stats |
| `/api/admin/export-training-data` | GET | None | Fine-tuning JSONL training data export |
| `/api/cron/followups` | GET | CRON_SECRET | Process due follow-ups (daily 9AM UTC) |
| `/api/cron/daily-report` | GET | CRON_SECRET | Auto-generate daily management report (6PM UTC) |

---

## 💰 Estimated Unit Economics

| Metric | Value |
|--------|-------|
| **Average tokens per conversation** | ~2,500 (prompt) + ~800 (completion) |
| **Cost per conversation (GPT-4.1)** | ~$0.011 |
| **Cost per follow-up (GPT-4.1-mini)** | ~$0.001 |
| **Cost per daily report (GPT-4.1)** | ~$0.02 |
| **Cost per RAG embedding** | ~$0.000004 |
| **Monthly cost @ 1,000 conversations** | ~$12–15 |
| **Monthly cost @ 10,000 conversations** | ~$120–150 |
| **Neon DB (free tier)** | $0 |
| **Vercel (Hobby)** | $0 |
| **Break-even** | ~1 conversion/month (avg course price ₹14,999) |

---

## 🔒 Security & Guardrails

- **Rate Limiting**: Upstash Redis sliding window (persistent), in-memory fallback, 30 requests/min per IP
- **Circuit Breaker**: Opens after 3 consecutive failures, 30s reset, half-open probe attempt
- **Daily Budget Cap**: Configurable via `DAILY_BUDGET_USD` (default $5/day), Redis-tracked
- **Grounding Check**: Post-generation verification catches hallucinated prices and unauthorized discounts
- **Contact Hours**: 9AM-8PM IST enforcement for outbound messages
- **Input Validation**: Zod schemas on every API route and tool parameter
- **Discount Policy**: 20% max enforced in code (not prompt), auto-escalation on violations
- **Consent Compliance**: Opt-out immediately cancels all scheduled follow-ups
- **Message Length**: 5,000 character limit on user messages
- **Iteration Cap**: Max 5 agent reasoning iterations per turn
- **Cron Authentication**: CRON_SECRET required on all scheduled endpoints
- **Event Auditing**: Every action logged to Event table (17 event types)

---

## ⚠️ Known Limitations & Improvement Opportunities

See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for the full list (18 items with improvement paths).

**Key remaining gaps**:
1. **Text-only** — No voice/STT/TTS integration (architecture supports it)
2. **Synthetic data** — All test data is generated, not from real customers
3. **No dashboard auth** — Admin pages are publicly accessible
4. **Message delivery simulated** — WhatsApp/SMS/Email infrastructure ready, Twilio not connected
5. **ML scoring untrained** — Feature extraction built, weights hand-tuned (retrain on 500+ leads)
6. **Single-region DB** — Neon Singapore only

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (or [Neon free tier](https://neon.tech))
- OpenAI API key

### Local Setup

```bash
# Clone the repository
git clone https://github.com/arsal-nez/ai-sales-agent.git
cd ai-sales-agent

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with: DATABASE_URL, OPENAI_API_KEY, NEXTAUTH_SECRET, CRON_SECRET
# Optional: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN (for persistent rate limiting, A/B testing, budget tracking)

# Set up database
npx prisma db push
npx prisma generate
npm run db:seed

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Deployment (Vercel + Neon)

1. **Neon Database**: Sign up at [neon.tech](https://neon.tech), create project, copy connection string
2. **Vercel**: Import repo, add environment variables (`DATABASE_URL`, `OPENAI_API_KEY`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`)
3. **Seed**: Run `npx prisma db push && npm run db:seed` after first deploy
4. **Cron**: Configured in `vercel.json` — activates automatically

---

## 📁 Project Structure

```
ai-sales-agent/
├── prisma/
│   ├── schema.prisma          # 10 models, 9 enums
│   └── seed.ts                # 12 synthetic leads across all stages
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page with chat widget
│   │   ├── dashboard/
│   │   │   ├── page.tsx       # Analytics dashboard + AI reports
│   │   │   └── leads/page.tsx # Lead management + detail view
│   │   ├── payment/page.tsx   # Test-mode payment page
│   │   └── api/
│   │       ├── chat/          # Main chat + close endpoints
│   │       ├── leads/         # Lead CRUD + conversations
│   │       ├── admin/         # Analytics, reports, generate-report
│   │       └── cron/          # Follow-ups + daily report workers
│   ├── components/
│   │   ├── chat/ChatWidget.tsx # Interactive chat with streaming
│   │   └── dashboard/         # StatsCards, FunnelChart, RecentActivity
│   └── lib/
│       ├── agent/orchestrator.ts  # Reasoning loop + system prompt
│       ├── ai/
│       │   ├── gateway.ts         # Model gateway + cost tracking
│       │   └── rag-advanced.ts    # Hybrid BM25 + cosine + LLM re-ranking
│       ├── tools/                 # 11 tool definitions + executor
│       ├── evaluation/            # 31 offline evaluation tests
│       ├── fine-tuning/           # Training data export pipeline
│       ├── channels/              # Multi-channel (WhatsApp/SMS/Email)
│       ├── ab-testing.ts          # A/B prompt variant framework
│       ├── budget.ts              # Daily spend cap (Redis-tracked)
│       ├── circuit-breaker.ts     # 3-failure threshold, auto-reset
│       ├── contact-hours.ts       # 9AM-8PM IST enforcement
│       ├── crm-sync.ts            # HubSpot CRM integration
│       ├── grounding.ts           # Price/discount hallucination check
│       ├── language.ts            # 7-language auto-detection
│       ├── ml-scoring.ts          # ML lead scoring (10 features)
│       ├── redis.ts               # Upstash Redis client
│       ├── rate-limit.ts          # Redis sliding window + fallback
│       ├── rag.ts                 # Keyword + semantic retrieval
│       └── products.ts            # Product catalog + discount rules
├── docs/
│   ├── architecture.svg           # System architecture diagram
│   ├── SOLUTION.md                # Business problem & solution
│   ├── ARCHITECTURE.md            # Detailed system architecture
│   ├── MODEL_SELECTION.md         # Model comparison & benchmarks
│   ├── EVALUATION.md              # Evaluation framework & results
│   ├── UNIT_ECONOMICS.md          # Cost breakdown
│   ├── LIMITATIONS.md             # 18 known limitations
│   ├── DEMO_SCRIPT.md             # 10-minute demo walkthrough
│   └── business_understanding.md  # Full business context
├── vercel.json                # Cron configuration
└── package.json
```

---

## 📄 Seed Data (12 Leads)

The database is pre-seeded with 12 realistic leads across all funnel stages:

| Lead | Stage | Score | Key Scenario |
|------|-------|-------|-------------|
| Priya Sharma | CONVERTED | 92 | Full conversion journey with payment |
| Rajesh Kumar | CONVERTED | 88 | Career switcher, enrolled successfully |
| Rahul Verma | NEGOTIATING | 75 | Price objection, wants bigger discount |
| Anita Desai | PITCHING | 65 | Working professional, time concerns |
| Vikram Patel | QUALIFYING | 40 | Just browsing, low engagement |
| Sneha Gupta | LOST | 55 | Chose competitor (Coursera) |
| Amit Joshi | ESCALATED | 70 | Wants 40% corporate discount for 5 employees |
| Deepika Nair | QUALIFIED | 78 | Pharmacist interested in AI, referral |
| Karthik Reddy | PITCHING | 60 | Skeptical about placement claims |
| Meera Iyer | NEW | 10 | Just said "hi" — minimal engagement |
| Fatima Shaikh | QUALIFYING | 45 | Graphic designer exploring AI |
| Suresh Menon | LOST | 30 | Opted out of communications |

Plus: 25 AI call records, 6 knowledge chunks, 54 conversation messages, 42 events, 8 follow-ups.

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [SOLUTION.md](docs/SOLUTION.md) | Business problem, solution, and deliverable coverage |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | 5-layer architecture, request path, design decisions |
| [MODEL_SELECTION.md](docs/MODEL_SELECTION.md) | Model comparison, benchmarks, A/B testing framework |
| [EVALUATION.md](docs/EVALUATION.md) | 31 offline tests with results, improvement loop |
| [UNIT_ECONOMICS.md](docs/UNIT_ECONOMICS.md) | Cost per conversation, per conversion, monthly projections |
| [LIMITATIONS.md](docs/LIMITATIONS.md) | 18 known limitations with improvement paths |
| [DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) | 10-minute live demo walkthrough for evaluators |
| [business_understanding.md](docs/business_understanding.md) | Full business context, segments, objections, guardrails |

---

## 📝 License

MIT

---

<div align="center">

**Built with** Next.js 16.5 + TypeScript + Tailwind CSS + Prisma 6 + OpenAI GPT-4.1

**Deployed at** [ai-sales-agent-ten-gold.vercel.app](https://ai-sales-agent-ten-gold.vercel.app)

</div>
