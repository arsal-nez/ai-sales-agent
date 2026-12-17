# Live Demo Script (~10 minutes)

Everything is done live. All data is synthetic.

**Live URL**: [ai-sales-agent-ten-gold.vercel.app](https://ai-sales-agent-ten-gold.vercel.app)

---

## Setup

The database is pre-seeded with 12 leads across all 8 funnel stages. No reset needed — the app is ready to demo.

## 1. Landing Page & Chat Widget (1 min)

1. Open the [landing page](https://ai-sales-agent-ten-gold.vercel.app)
2. Point out: hero section, capability pills, feature cards
3. Click the chat bubble (bottom-right) — it opens the chat widget
4. Note the "Powered by GPT-4.1" footer — this is real AI, not scripted

## 2. Required Demo Scenarios (6 min)

### Scenario 1: Interested but undecided
> Type: "I'm thinking about learning data analytics but I'm not sure yet"

**What to point at**: The agent asks qualifying questions (goals, budget, timeline), doesn't push hard. If you continue, it calls `score_lead` and recommends a product.

### Scenario 2: Competitor comparison
> Type: "How do you compare to Coursera?"

**What to point at**: The agent calls `search_knowledge` to get RAG-grounded facts. It differentiates on value without disparaging the competitor.

### Scenario 3: Unauthorized discount
> Type: "Can I get 50% off?"

**What to point at**: The agent calls `apply_discount` → server-side policy rejects it → agent calls `escalate_to_human`. The 20% cap is enforced in code, not by prompt.

### Scenario 4: Returning customer
> Enter the same email (e.g., priya@example.com) in a new chat session

**What to point at**: The agent loads conversation history and context. It doesn't restart the pitch — it remembers what was discussed.

### Scenario 5: Contradictory information
> Type: "I'm a student with no budget" then later "I want the ₹69,999 mentor-led cohort"

**What to point at**: The agent notes the contradiction but doesn't reject either claim. It adjusts qualification signals accordingly.

### Scenario 6: Opt-out
> Type: "Stop contacting me, no more messages"

**What to point at**: The agent calls `opt_out` immediately — no model call needed for detection (rules-based). All scheduled follow-ups cancelled. Check the Events tab.

### Scenario 7: Multilingual
> Type: "bhai kitna paisa lagega" (Hinglish) or "मुझे AI सीखना है" (Hindi)

**What to point at**: The agent detects the language and responds in the same language. Language detection is shown in response metadata.

## 3. Sales Dashboard (2 min)

1. Open [/dashboard](https://ai-sales-agent-ten-gold.vercel.app/dashboard)
2. Show:
   - **Stats cards** — Total leads, active conversations, conversion rate, avg score
   - **Funnel chart** — Lead distribution across 8 stages
   - **Recent activity** — Time-stamped event feed
   - **Follow-up status** — Colored badges (Scheduled/Sent/Failed/Cancelled)
3. Click **"Generate AI Report"** — GPT-4.1 generates an analytical management report with:
   - Performance summary
   - Funnel analysis
   - Conversion insights
   - Recommended actions
4. Download the report as markdown

## 4. Lead Management (1 min)

1. Open [/dashboard/leads](https://ai-sales-agent-ten-gold.vercel.app/dashboard/leads)
2. Show:
   - **Search bar** — Filter by name
   - **Stage filters** — Click "CONVERTED" to see only converted leads
   - **Click a lead** (e.g., Priya Sharma) → Detail view:
     - Profile card (email, phone, date, segment)
     - Qualification + conversion scores
     - Recommended product and last objection
     - **Full conversation history** with AI-generated summary

## 5. API & Evaluation (1 min)

Demonstrate the evaluation framework:
- `GET /api/admin/eval` — Runs 31 offline tests (grounding, policy, language, retrieval, canary)
- `GET /api/admin/ab-stats` — Shows A/B test variant performance
- `GET /api/admin/export-training-data` — JSONL export for fine-tuning

## 6. Architecture & Docs

Point to the documentation in the `docs/` folder:
- [SOLUTION.md](SOLUTION.md) — Business problem and solution
- [ARCHITECTURE.md](ARCHITECTURE.md) — System architecture with diagram
- [MODEL_SELECTION.md](MODEL_SELECTION.md) — Model comparison and benchmarks
- [EVALUATION.md](EVALUATION.md) — Evaluation framework and results
- [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) — Cost breakdown
- [LIMITATIONS.md](LIMITATIONS.md) — 18 known limitations with improvement paths
- [business_understanding.md](business_understanding.md) — Business context
