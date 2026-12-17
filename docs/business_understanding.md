# Business Understanding: SkillSprint Academy (Synthetic Business)

> **Note**: SkillSprint Academy is a fictional online upskilling academy. All prices, courses, students, and conversations are synthetic. This document describes the business context the AI agent operates in.

## 1. The Business

SkillSprint Academy offers online upskilling courses in three tracks, each with two tiers:

| Product | Tier | Target | Price (INR) |
|---------|------|--------|-------------|
| Data Analytics Track | Self-paced | Career switchers, beginners | ₹24,999 |
| Data Analytics Track | Mentor-led cohort | Serious learners wanting placement | ₹49,999 |
| Full-Stack Track | Self-paced | Aspiring developers | ₹29,999 |
| Full-Stack Track | Mentor-led cohort | Job seekers wanting industry mentorship | ₹59,999 |
| AI/ML Track | Self-paced | Tech professionals upskilling | ₹34,999 |
| AI/ML Track | Mentor-led cohort | Researchers and career-switchers | ₹69,999 |

Revenue comes from course enrollment fees. Mentor-led cohorts include placement support, 1-on-1 mentorship, and capstone projects.

## 2. Target Segments

| Segment | Profile | Key Concern | Budget |
|---------|---------|-------------|--------|
| **Career Switcher** | Working professional changing fields | "Will I get a job?" | ₹30-70K |
| **Student** | College student or recent graduate | "Is it worth it?" | ₹20-35K |
| **Working Professional** | Upskilling in current role | "Do I have time?" | ₹40-70K |

## 3. Existing Sales Journey (Before AI)

1. **Lead arrives** — via website, referral, or social media
2. **First contact** — human rep calls/emails within 24 hours (often delayed)
3. **Qualification** — rep asks about goals, budget, timeline (inconsistent)
4. **Product pitch** — rep recommends based on judgment (varies by rep)
5. **Objection handling** — rep handles common concerns (quality varies)
6. **Follow-up** — 2-4 weeks of manual follow-up (**biggest leak: 60-80% of leads get no follow-up**)
7. **Conversion** — enrollment and payment
8. **Post-sale** — onboarding and support

## 4. Common Objections

| Objection | What's Really Going On | Agent Strategy |
|-----------|----------------------|----------------|
| "It's too expensive" | Can't see ROI | Show placement rates, payment options |
| "Let me think about it" | Under-informed, unsure | Offer to answer specific concerns, schedule callback |
| "Competitor is cheaper" | Comparing unlike things | Feature comparison, emphasize mentorship |
| "Give me 30% off" | Testing the limit | Offer valid codes (max 20%), escalate if above |
| "Will I get a job?" | Placement anxiety | Share placement rates, alumni stories |
| "I don't have time" | Working professional | Suggest self-paced tier, flexible schedule |
| "Stop messaging me" | Opt-out | Honour instantly, no model call |

## 5. Conversion Metrics

**Primary conversion**: Enrollment payment.

**Micro-conversions tracked**:
- Qualified (lead scoring)
- Product recommended
- Payment link created
- Callback booked
- Follow-up scheduled

**Terminal states**: Converted, Lost (with reason), Opted out, Escalated.

## 6. Where AI Creates Value

| Area | Before (Human) | After (AI Agent) | Metric |
|------|---------------|------------------|--------|
| First response | Up to 24 hours | Under 5 seconds | Response time |
| Follow-up discipline | Leads forgotten | Every lead followed per policy | Coverage rate |
| Qualification cost | ~20 min per lead | Automated, structured | Cost per qualified lead |
| Discount compliance | Manual, error-prone | Server-side enforcement | Policy violations |
| Management visibility | Manual spreadsheets | AI-generated daily reports | Time saved |
| Lost-sale insight | Anecdotal | Structured loss reasons in events | Data quality |

## 7. Guardrails

1. **Never promise a discount above 20%** — above that, escalate to human
2. **Never invent prices or features** — grounding check catches hallucinated prices
3. **Respect opt-out instantly** — rules-based, no AI call needed
4. **Contact only during business hours** — 9AM-8PM IST for outbound
5. **Stop after policy limit** — follow-up stops after scheduled attempts or explicit "no"
6. **Escalate when needed** — complaints, legal talk, corporate deals, anger, repeated confusion
7. **Daily budget cap** — stops AI calls when daily spend limit is reached
