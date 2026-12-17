# Unit Economics

All costs are estimates based on OpenAI API pricing as of December 2026. Infrastructure costs assume Vercel Hobby (free) and Neon free tier.

## 1. AI Cost Per Unit

| Action | Model | Calls | Estimated Cost |
|--------|-------|-------|---------------|
| One reply turn | GPT-4.1 | 1-2 (agent + tool) | $0.011 |
| One reply turn | GPT-4.1-mini | 1-2 | $0.002 |
| One follow-up | GPT-4.1-mini | 1 | $0.001 |
| One RAG embedding | text-embedding-3-small | 1 | $0.000004 |
| One daily report | GPT-4.1 | 1 | $0.02 |
| One LLM re-rank | GPT-4.1-mini | 1 | $0.0005 |
| One intent classify | GPT-4.1-mini | 1 | $0.00006 |
| One A/B variant log | Redis only | 0 | $0 |

## 2. Cost Per Full Lead Lifecycle

Assumptions: average 4 outbound follow-ups, 55% reply rate, ~6 conversation turns.

| Component | GPT-4.1 (Primary) | GPT-4.1-mini (Budget) |
|-----------|-------------------|----------------------|
| 6 conversation turns | $0.066 | $0.012 |
| 4 follow-ups | $0.004 | $0.004 |
| 1 summary | $0.002 | $0.001 |
| 2 RAG lookups | $0.000008 | $0.000008 |
| **Total per lead** | **~$0.072** | **~$0.017** |

## 3. Cost Per Conversion

Based on seed data: 2 conversions out of 12 leads (16.7% conversion rate). Real-world conversion rates for EdTech are typically 2-8%.

| Conversion Rate | Cost Per Conversion (GPT-4.1) | Cost Per Conversion (Mini) |
|----------------|-------------------------------|---------------------------|
| 2% | $3.60 | $0.85 |
| 5% | $1.44 | $0.34 |
| 10% | $0.72 | $0.17 |
| 16.7% (seed) | $0.43 | $0.10 |

Average course price: ₹14,999-69,999. Even at 2% conversion with GPT-4.1, the AI cost per conversion ($3.60 ≈ ₹300) is negligible vs revenue (₹14,999+).

## 4. Monthly Operating Cost

| Volume | GPT-4.1 | GPT-4.1-mini | Infrastructure |
|--------|---------|-------------|----------------|
| 100 conversations/month | $7.20 | $1.70 | $0 |
| 1,000 conversations/month | $72 | $17 | $0 |
| 10,000 conversations/month | $720 | $170 | ~$20 (Redis + DB upgrade) |

Infrastructure: Vercel Hobby ($0), Neon free tier ($0), Upstash Redis free tier ($0).

## 5. Vs Human-Led Process

| Metric | Human Sales Rep | AI Agent |
|--------|----------------|----------|
| Monthly cost | ₹25,000-40,000 | ~₹1,000 ($12) @ 1K leads |
| Leads per day | ~50 | Unlimited (API-bound) |
| First response | Up to 24 hours | Under 5 seconds |
| Follow-up discipline | 20-40% | 100% of consented |
| Operating hours | 9-6, Mon-Sat | 24/7 |
| Cost per conversation | ~₹500+ | ~₹1 ($0.011) |
| **Cost reduction** | — | **99.8%** |

Worked example: 1,000 leads/month requires ~2 reps (₹60,000/month) vs $12/month of AI cost.

## 6. Spend Guardrails

- **Daily budget cap**: `DAILY_BUDGET_USD` env var (default $5/day)
- **Tracked via**: Upstash Redis (persistent) or in-memory (serverless fallback)
- **Behavior when exhausted**: Agent returns a holding message; no API calls made
- **Circuit breaker**: After 3 consecutive API failures, stops calling for 30 seconds

## 7. Not Included in Estimates

- WhatsApp/SMS provider fees (Twilio: ~$0.005/message domestic)
- Vercel Pro plan if needed ($20/month for more functions)
- Neon paid tier ($19/month for more storage/compute)
- Fine-tuning cost (~$25 one-time for 1K training examples)
- Prompt caching (would reduce input costs by ~40%)
