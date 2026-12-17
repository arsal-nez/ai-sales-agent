# Known Limitations & Improvement Opportunities

## Not Yet Measured

1. **No live conversation benchmarking** — The evaluation framework tests grounding, policy, language detection, and retrieval offline. Live conversation quality (task completion, hallucination rate, judge scores) requires API key spend (~$1-2 per run) and is not yet benchmarked.

2. **AI judge not calibrated** — If we add LLM-as-judge evaluation, it won't be calibrated against human grades. The next step would be hand-grading 20 conversations.

3. **Synthetic data only** — All seed data, funnel rates, scoring, and report patterns come from synthetic leads. They prove the machinery works, not business outcomes.

## Agent & Guardrails

4. **Grounding check is pattern-based** — It catches invented rupee amounts and unapproved discount percentages, but cannot verify every factual claim. A statement like "installation takes one day" would pass. Future: Add more product-specific assertions.

5. **RAG misses semantic-only matches** — "Loan facility" should find EMI information but doesn't with keyword search alone. The LLM re-ranker helps but adds latency and cost. Future: Dense embeddings with cross-encoder re-ranking.

6. **Language support limited to 7** — English, Hindi, Hinglish, Tamil, Telugu, Kannada, Bengali are detected. Other Indian languages (Marathi, Gujarati, Malayalam, Punjabi) are not in the detection set. GPT-4.1 can still respond in them if asked explicitly.

7. **A/B testing requires Redis** — Variant assignment falls back to random (non-persistent) without Upstash Redis. Stats collection also requires Redis.

## Channels & Operations

8. **Message delivery is simulated** — No WhatsApp/SMS provider is connected. The webhook endpoints and multi-channel infrastructure are production-ready; connecting Twilio requires account setup and Meta-approved templates.

9. **No voice channel** — Text-only. Speech-to-text for Hinglish and text-to-speech are future steps. The architecture supports a voice adapter.

10. **Serverless limitations** — Vercel Hobby plan allows only daily cron (not every 15 minutes). Rate limiting uses Upstash Redis (persistent) or in-memory (resets on cold start).

11. **No user authentication on dashboard** — The admin dashboard and lead management are publicly accessible. Production deployment needs per-user accounts and role-based access.

12. **Daily budget counter** — Tracked in Redis (persistent) or in-memory (resets on cold start without Redis). With Redis configured, it's reliable.

## Business Logic

13. **Lead scoring is rules-based** — The weighted scoring model uses hand-tuned weights. An ML model (`src/lib/ml-scoring.ts`) is implemented but not trained on real data. Re-train when 500+ real leads with outcomes are available.

14. **CRM sync is optional** — HubSpot integration is coded but requires a free HubSpot account and access token. Without it, all data stays in the local database.

15. **Fine-tuning pipeline ready but not run** — The training data export and JSONL formatter are built (`src/lib/fine-tuning/pipeline.ts`). Running it costs ~$25 and requires 50+ quality conversations.

## Infrastructure

16. **Single-region database** — Neon Singapore. Multi-region read replicas are possible but not configured.

17. **No monitoring/alerting** — No Sentry, no PagerDuty, no uptime monitoring. Circuit breaker handles API failures locally but doesn't alert anyone.

18. **Contact hours hardcoded** — 9AM-8PM IST is hardcoded in `src/lib/contact-hours.ts`. Should be configurable per business or via admin UI.
