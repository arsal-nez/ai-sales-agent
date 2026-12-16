import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const products = [
  {
    name: "Data Analytics Track",
    tier: "Self-paced",
    price: 24999,
    description:
      "Master SQL, Excel, Power BI, and build a portfolio. Learn at your own pace with recorded lessons, hands-on projects, and community support.",
    features: [
      "SQL fundamentals to advanced queries",
      "Excel for data analysis",
      "Power BI dashboard creation",
      "3 portfolio projects",
      "Community Discord access",
      "Certificate of completion",
    ],
  },
  {
    name: "Data Analytics Track",
    tier: "Mentor-led cohort",
    price: 49999,
    description:
      "Live mentorship, placement support, and everything in self-paced. Join a cohort of peers with weekly live sessions and 1-on-1 mentor guidance.",
    features: [
      "Everything in Self-paced",
      "Weekly live mentor sessions",
      "1-on-1 career coaching",
      "Placement support & mock interviews",
      "Resume review",
      "6-month placement guarantee",
    ],
  },
  {
    name: "Full-Stack Track",
    tier: "Self-paced",
    price: 29999,
    description:
      "Learn MERN stack development, deployment, and build 3 real projects. Go from zero to full-stack developer.",
    features: [
      "MongoDB, Express, React, Node.js",
      "REST API design",
      "Authentication & authorization",
      "Cloud deployment (AWS/Vercel)",
      "3 full-stack projects",
      "Certificate of completion",
    ],
  },
  {
    name: "Full-Stack Track",
    tier: "Mentor-led cohort",
    price: 59999,
    description:
      "Live cohort with mock interviews and everything in self-paced. Build production-grade apps with industry mentors.",
    features: [
      "Everything in Self-paced",
      "Live cohort sessions (12 weeks)",
      "Mock technical interviews",
      "Code review by senior engineers",
      "Capstone project with industry partner",
      "Placement cell access",
    ],
  },
  {
    name: "AI/ML Track",
    tier: "Self-paced",
    price: 34999,
    description:
      "Python, Machine Learning, and LLM application development. Build intelligent applications from scratch.",
    features: [
      "Python for ML",
      "Scikit-learn & TensorFlow basics",
      "NLP & LLM app development",
      "RAG application building",
      "3 AI/ML projects",
      "Certificate of completion",
    ],
  },
  {
    name: "AI/ML Track",
    tier: "Mentor-led cohort",
    price: 69999,
    description:
      "Capstone project with placement cell access and everything in self-paced. Work on real AI problems with industry experts.",
    features: [
      "Everything in Self-paced",
      "Industry capstone project",
      "Weekly live sessions with AI practitioners",
      "1-on-1 mentorship",
      "Research paper guidance",
      "Placement cell & referral network",
    ],
  },
];

const knowledgeBase = [
  {
    source: "product_catalog",
    title: "SkillSprint Academy — Product Catalog",
    content: `SkillSprint Academy offers three tracks, each in two tiers:

1. Data Analytics Track
   - Self-paced (₹24,999): SQL, Excel, Power BI, 3 portfolio projects, community Discord, certificate.
   - Mentor-led cohort (₹49,999): Everything in self-paced plus weekly live mentor sessions, 1-on-1 career coaching, placement support, mock interviews, resume review, 6-month placement guarantee.

2. Full-Stack Track
   - Self-paced (₹29,999): MERN stack (MongoDB, Express, React, Node.js), REST APIs, auth, cloud deployment, 3 projects, certificate.
   - Mentor-led cohort (₹59,999): Everything in self-paced plus 12-week live cohort, mock technical interviews, code review by senior engineers, capstone with industry partner, placement cell.

3. AI/ML Track
   - Self-paced (₹34,999): Python, ML with scikit-learn & TensorFlow, NLP, LLM apps, RAG, 3 projects, certificate.
   - Mentor-led cohort (₹69,999): Everything in self-paced plus industry capstone, weekly live sessions, 1-on-1 mentorship, research paper guidance, placement cell & referral network.`,
  },
  {
    source: "pricing_policy",
    title: "Discount & Pricing Policy",
    content: `Discount Policy:
- Early-bird discount: 10% off list price (available for upcoming cohorts only).
- Student discount: 15% off (requires valid student ID claim).
- Referral discount: 5% off (when referred by an existing student).
- Maximum stackable discount: 20% (no combination can exceed this).
- Any discount request beyond 20% or any custom pricing MUST be escalated to a human sales manager. The AI agent cannot approve discounts above 20%.
- EMI/installment plans: Available on mentor-led cohorts (3 or 6 months, no extra cost). Self-paced tracks are one-time payment only.`,
  },
  {
    source: "objection_playbook",
    title: "Common Objection Handling Playbook",
    content: `1. "Too expensive."
   Response approach: Acknowledge the concern. Break down the ROI — average salary increase post-completion is 40-60%. Compare to a college semester cost. Mention EMI options for mentor-led. Offer the self-paced tier as a budget-friendly alternative. Highlight the placement guarantee for mentor-led.

2. "I'll think about it."
   Response approach: Respect their pace. Ask what specific concern is holding them back. Offer to schedule a free counselling session. Mention early-bird deadline if applicable. Share a success story relevant to their background.

3. "Competitor X is cheaper / better."
   Response approach: Never disparage competitors. Acknowledge they're doing research. Differentiate on: live mentorship (not just recorded), placement support with guarantee, project-based learning with real industry problems, small cohort sizes (max 30). Ask which specific features matter most to them.

4. "Will I actually get a job?"
   Response approach: Share placement statistics (85% placement rate within 6 months for mentor-led graduates). Mention the placement guarantee. Describe the career support: resume review, mock interviews, referral network. Share anonymized success stories of career switchers.

5. "I don't have time."
   Response approach: Self-paced tracks have no deadlines — learn at their speed. Mentor-led cohorts need 10-15 hours/week. Recorded sessions available for replay. Weekend batch options. Many working professionals complete alongside their job.

6. "Can you give me a bigger discount?"
   Response approach: Explain the maximum discount policy (20% cap). Show which discounts they qualify for. If they want more, offer to escalate to a human manager. Suggest EMI to reduce immediate financial burden. Highlight the value vs. cost comparison.`,
  },
  {
    source: "company_info",
    title: "About SkillSprint Academy",
    content: `SkillSprint Academy is an online upskilling academy focused on tech careers. Founded in 2023, we've helped 2,000+ learners transition into tech roles.

Key facts:
- 85% placement rate within 6 months (mentor-led cohort graduates)
- Average salary increase: 40-60% post-completion
- 50+ industry mentors from companies like Google, Amazon, Microsoft, Flipkart
- Cohort sizes capped at 30 for personalized attention
- Headquarters: Bangalore, India
- All courses are online with optional weekend meetups in Bangalore, Delhi, Mumbai

Mission: Make quality tech education accessible and outcome-driven.`,
  },
  {
    source: "competitor_comparison",
    title: "Competitor Comparison (Factual)",
    content: `How SkillSprint compares (factual, never disparaging):

vs. Generic MOOC platforms (Coursera, Udemy):
- SkillSprint: Live mentorship, placement support, project-based. Higher price but higher outcomes.
- MOOCs: Self-paced, affordable, wide range. Lower completion rates, no placement support.

vs. Coding bootcamps (Masai, Newton School):
- SkillSprint: Flexible timing (self-paced option), no ISA required, upfront transparent pricing.
- Bootcamps: Intensive full-time, ISA model, higher time commitment.

vs. University programs:
- SkillSprint: 3-6 months, industry-focused, affordable.
- University: 1-2 years, broader curriculum, higher cost, degree credential.

Our differentiators: Small cohort sizes, 1-on-1 mentorship, placement guarantee, industry capstone projects.`,
  },
  {
    source: "faq",
    title: "Frequently Asked Questions",
    content: `Q: Can I switch tracks mid-course?
A: Yes, within the first 2 weeks. Contact support for a track transfer.

Q: Is there a refund policy?
A: Full refund within 7 days of enrollment if less than 20% of content is accessed. After that, no refunds but you can pause and resume.

Q: Do I need prior experience?
A: Self-paced tracks start from basics — no prior experience needed. Mentor-led cohorts assume basic computer literacy.

Q: What's the placement guarantee?
A: If you complete the mentor-led cohort with 80%+ attendance and all projects, and don't receive a job offer within 6 months, we refund 100% of tuition.

Q: Can I access course material after completion?
A: Yes, lifetime access to all recorded content and updates.

Q: What tech stack do I need?
A: A laptop with 8GB+ RAM and stable internet. All tools used are free or have free tiers.`,
  },
];

const syntheticLeads = [
  {
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91-9876543210",
    segment: "CAREER_SWITCHER" as const,
    source: "WEB_CHAT" as const,
  },
  {
    name: "Rahul Verma",
    email: "rahul.verma@example.com",
    phone: "+91-9876543211",
    segment: "STUDENT" as const,
    source: "WEB_CHAT" as const,
  },
  {
    name: "Anita Desai",
    email: "anita.desai@example.com",
    phone: "+91-9876543212",
    segment: "WORKING_PROFESSIONAL" as const,
    source: "REFERRAL" as const,
  },
  {
    name: "Vikram Patel",
    email: "vikram.patel@example.com",
    segment: "STUDENT" as const,
    source: "WEB_CHAT" as const,
  },
  {
    name: "Sneha Gupta",
    email: "sneha.gupta@example.com",
    phone: "+91-9876543214",
    segment: "CAREER_SWITCHER" as const,
    source: "CSV_IMPORT" as const,
  },
];

async function main() {
  console.log("Seeding database...");

  // Seed admin user
  const hashedPassword = await hash("admin123", 12);
  await prisma.adminUser.upsert({
    where: { email: "admin@skillsprint.com" },
    update: {},
    create: {
      email: "admin@skillsprint.com",
      hashedPassword,
      name: "Admin",
    },
  });
  console.log("Admin user created");

  // Seed knowledge base
  for (const chunk of knowledgeBase) {
    await prisma.knowledgeChunk.create({
      data: {
        source: chunk.source,
        title: chunk.title,
        content: chunk.content,
        embedding: [], // will be populated by embedding job
      },
    });
  }
  console.log(`${knowledgeBase.length} knowledge chunks created`);

  // Seed synthetic leads
  for (const lead of syntheticLeads) {
    const created = await prisma.lead.upsert({
      where: { email: lead.email },
      update: {},
      create: lead,
    });
    await prisma.leadState.upsert({
      where: { leadId: created.id },
      update: {},
      create: {
        leadId: created.id,
        qualificationScore: 0,
        stage: "NEW",
      },
    });
  }
  console.log(`${syntheticLeads.length} synthetic leads created`);

  // Store product catalog as JSON events for quick retrieval
  await prisma.event.create({
    data: {
      type: "LEAD_CREATED",
      payload: { catalog: products, _type: "product_catalog_snapshot" },
    },
  });
  console.log("Product catalog snapshot stored");

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
