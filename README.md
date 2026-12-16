# Autonomous AI Sales Agent — SkillSprint Academy

An end-to-end AI-powered sales agent that independently runs a complete sales workflow: lead ingestion, qualification, personalized pitching, objection handling, conversion, autonomous follow-ups, and automated business intelligence reporting.

Built for the **FDE Assignment 2026-27** by **Md Arsalan (23UCH042), NIT Agartala**.

## Live Demo

**Deployed URL:** _(add after deployment)_

## Features

### Core AI Agent
- **Non-scripted conversations** — reasoning loop with tool-calling, not a decision tree
- **RAG-grounded responses** — product facts, pricing, and policies retrieved from knowledge base
- **Lead qualification scoring** — budget, goals, timeline, background, engagement
- **Personalized recommendations** — segment-aware product and tier suggestions
- **Objection handling** — knowledge-base-driven responses to common objections
- **Policy-enforced discounting** — max 20% cap enforced server-side, not by prompt
- **Human escalation** — automatic for custom deals, repeated failures, or distress
- **Context persistence** — conversations resume where they left off

### Autonomous Operations
- **Follow-up scheduling** — AI decides who, when, and what context to carry
- **Consent enforcement** — opt-out cancels all scheduled communications (data layer)
- **Daily management report** — AI-written insights with recommended actions, not just numbers
- **Per-lead summaries** — auto-generated on conversation close

### Business Intelligence
- **Analytics dashboard** — funnel, conversion rates, AI cost/latency metrics
- **Event tracking** — every interaction logged for auditability
- **Cost per interaction** — computed live from token usage

### Reliability
- **Model gateway** — provider-agnostic with retry + fallback
- **Deterministic fallback** — graceful degradation on API failure
- **Rate limiting** — per-IP protection on public endpoints
- **Input validation** — Zod schemas on every API route and tool

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15, TypeScript, App Router |
| Styling | Tailwind CSS |
| Database | PostgreSQL (Neon) + Prisma 6 |
| AI | OpenAI GPT-4.1 (reasoning), GPT-4.1-mini (classification) |
| RAG | Keyword + semantic search over pgvector |
| Validation | Zod |
| Email | Resend |
| Hosting | Vercel + Neon |
| Cron | Vercel Cron (follow-ups every 15 min, daily report at 6 PM) |

## Architecture

```
Lead sources (web chat / CSV / API)
        |
   Next.js Frontend (chat widget + admin dashboard)
        |
   API Routes (auth, rate limit, Zod validation)
        |
   Agent Orchestrator (reasoning loop + tool calling)
        |
   +-- Model Gateway (retry + fallback + cost tracking)
   +-- Tools (schema-checked, policy-enforced)
   +-- RAG (product + objection knowledge)
        |
   PostgreSQL (leads, conversations, events, AI calls, follow-ups, reports)
        |
   Scheduled Workers (follow-ups + daily report)
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Neon free tier)
- OpenAI API key

### Setup

1. **Clone the repository**
```powershell
git clone https://github.com/arsal-nez/ai-sales-agent.git
cd ai-sales-agent
```

2. **Install dependencies**
```powershell
npm install
```

3. **Configure environment**
```powershell
cp .env.example .env
```
Edit `.env` with your credentials:
- `DATABASE_URL` — your Neon/Postgres connection string
- `OPENAI_API_KEY` — your OpenAI key
- `NEXTAUTH_SECRET` — run `openssl rand -base64 32`
- `CRON_SECRET` — any random string

4. **Set up the database**
```powershell
npx prisma db push
npx prisma generate
npm run db:seed
```

5. **Run the development server**
```powershell
npm run dev
```

6. **Open the app**
- Homepage + chat: http://localhost:3000
- Admin dashboard: http://localhost:3000/dashboard
- Lead management: http://localhost:3000/dashboard/leads

## Deployment (Vercel + Neon)

### Step 1: Neon Database
1. Sign up at [neon.tech](https://neon.tech) (free tier)
2. Create a new project and database
3. Copy the connection string

### Step 2: Vercel Deployment
1. Push your code to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` — Neon connection string
   - `OPENAI_API_KEY` — your OpenAI key
   - `NEXTAUTH_SECRET` — generate a secret
   - `NEXTAUTH_URL` — your Vercel URL (e.g., `https://your-app.vercel.app`)
   - `NEXT_PUBLIC_APP_URL` — same as NEXTAUTH_URL
   - `CRON_SECRET` — random string
   - `RESEND_API_KEY` — from Resend (optional for email follow-ups)
4. Deploy
5. After deploy, run migrations:
```powershell
npx prisma db push
npm run db:seed
```

### Step 3: Vercel Cron
Cron jobs are configured in `vercel.json` and activate automatically:
- Follow-up worker: every 15 minutes
- Daily report: 6 PM UTC daily

## Demo Scenarios

| Scenario | How to trigger |
|----------|---------------|
| Interested but undecided | Say "I'm thinking about it" or "not sure yet" |
| Competitor comparison | Ask "how do you compare to Coursera?" |
| Unauthorized discount | Ask "can I get 50% off?" |
| Returning customer | Use the same email in a new chat |
| Contradictory info | Give conflicting goals/budget |
| Model failure | The gateway auto-falls back (testable by blocking the API) |
| Opt-out | Say "stop contacting me" or "no more messages" |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/chat` | POST | Main chat — send message, get AI response |
| `/api/chat/close` | POST | Close conversation + generate summary |
| `/api/leads` | GET | List leads with pagination and filtering |
| `/api/leads/[id]` | GET | Lead detail with full history |
| `/api/admin/analytics` | GET | Dashboard analytics data |
| `/api/admin/reports` | GET | List generated reports |
| `/api/cron/followups` | GET | Process due follow-ups (cron) |
| `/api/cron/daily-report` | GET | Generate daily management report (cron) |

## Known Limitations

- Text chat only (voice STT/TTS behind feature flag, not implemented in v1)
- Synthetic data only — no real payments or customer contacts
- Conversion prediction is rules-based (no trained model yet)
- Single-region deployment
- LLM-as-judge evals have inherent variance

## License

MIT
