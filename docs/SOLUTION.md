# Solution: SkillSprint Academy AI Sales Agent

## Business Problem

SkillSprint Academy is a synthetic online upskilling academy selling Data Analytics, Full-Stack, and AI/ML tracks across two tiers (Self-paced and Mentor-led cohort). The sales funnel has these pain points:

1. **Slow first response** — human reps take hours to reply; leads go cold
2. **Inconsistent qualification** — no structured scoring; reps vary wildly in judgment
3. **Follow-up discipline** — 60-80% of leads get no follow-up after first contact
4. **Policy violations** — reps sometimes offer unauthorized discounts verbally
5. **Zero visibility** — no daily metrics, no funnel analysis, no loss-reason tracking
6. **Cost** — human sales reps cost ₹25-40K/month each, handling ~50 leads/day

## What Was Built

An **end-to-end autonomous AI sales agent** that handles the full funnel:

| Capability | Implementation |
|-----------|---------------|
| **Customer conversation** | GPT-4.1 reasoning loop with 11 function-calling tools; non-scripted, context-aware, multilingual (English, Hindi, Hinglish, Tamil, Telugu, Kannada, Bengali) |
| **Autonomous follow-ups** | Vercel Cron daily; AI decides who, when, and what context; respects opt-out and contact hours (9AM-8PM IST) |
| **Rules in code** | 20% discount cap enforced server-side; grounding check catches invented prices; circuit breaker after 3 API failures; daily budget cap |
| **Management reporting** | GPT-4.1 generates analytical daily report with recommended actions |
| **Evaluation framework** | Automated offline tests: grounding, policy, language detection, retrieval quality, canary detection |
| **Reliability** | Model gateway with auto-fallback (GPT-4.1 → mini → nano); circuit breaker; deterministic error responses |

## Deliverable Coverage

| Deliverable | Location |
|------------|----------|
| Live application | [ai-sales-agent-ten-gold.vercel.app](https://ai-sales-agent-ten-gold.vercel.app) |
| Source code | [github.com/arsal-nez/ai-sales-agent](https://github.com/arsal-nez/ai-sales-agent) |
| Business problem & solution | This file |
| System architecture | [docs/ARCHITECTURE.md](ARCHITECTURE.md), [docs/architecture.svg](architecture.svg) |
| Model selection & benchmarks | [docs/MODEL_SELECTION.md](MODEL_SELECTION.md) |
| Evaluation framework | [docs/EVALUATION.md](EVALUATION.md), `GET /api/admin/eval` |
| Reporting dashboard | [/dashboard](https://ai-sales-agent-ten-gold.vercel.app/dashboard) |
| Sample management report | Generate at [/dashboard](https://ai-sales-agent-ten-gold.vercel.app/dashboard) → "Generate AI Report" |
| Unit economics | [docs/UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) |
| Limitations | [docs/LIMITATIONS.md](LIMITATIONS.md) |
| Demo script | [docs/DEMO_SCRIPT.md](DEMO_SCRIPT.md) |

## Measurable Value

| Metric | Human-Led | AI Agent |
|--------|----------|----------|
| First response time | Up to 24 hours | Under 5 seconds |
| Cost per conversation | ~₹500+ | ~₹1 ($0.011) |
| Follow-up discipline | 20-40% of leads | 100% of consented leads |
| Qualification consistency | Varies by rep | Structured 5-signal scoring |
| Operating hours | 9-6, Mon-Sat | 24/7 |
| Policy compliance | Manual enforcement | Server-side enforcement |
| Management reporting | Manual spreadsheets | AI-generated daily at 6PM UTC |
