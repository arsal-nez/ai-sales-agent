import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const products = [
  { name: "Data Analytics Track", tier: "Self-paced", price: 24999, description: "Master SQL, Excel, Power BI, and build a portfolio.", features: ["SQL fundamentals to advanced queries", "Excel for data analysis", "Power BI dashboard creation", "3 portfolio projects", "Community Discord access", "Certificate of completion"] },
  { name: "Data Analytics Track", tier: "Mentor-led cohort", price: 49999, description: "Live mentorship, placement support, and everything in self-paced.", features: ["Everything in Self-paced", "Weekly live mentor sessions", "1-on-1 career coaching", "Placement support & mock interviews", "Resume review", "6-month placement guarantee"] },
  { name: "Full-Stack Track", tier: "Self-paced", price: 29999, description: "Learn MERN stack development, deployment, and build 3 real projects.", features: ["MongoDB, Express, React, Node.js", "REST API design", "Authentication & authorization", "Cloud deployment (AWS/Vercel)", "3 full-stack projects", "Certificate of completion"] },
  { name: "Full-Stack Track", tier: "Mentor-led cohort", price: 59999, description: "Live cohort with mock interviews and everything in self-paced.", features: ["Everything in Self-paced", "Live cohort sessions (12 weeks)", "Mock technical interviews", "Code review by senior engineers", "Capstone project with industry partner", "Placement cell access"] },
  { name: "AI/ML Track", tier: "Self-paced", price: 34999, description: "Python, Machine Learning, and LLM application development.", features: ["Python for ML", "Scikit-learn & TensorFlow basics", "NLP & LLM app development", "RAG application building", "3 AI/ML projects", "Certificate of completion"] },
  { name: "AI/ML Track", tier: "Mentor-led cohort", price: 69999, description: "Capstone project with placement cell access and everything in self-paced.", features: ["Everything in Self-paced", "Industry capstone project", "Weekly live sessions with AI practitioners", "1-on-1 mentorship", "Research paper guidance", "Placement cell & referral network"] },
];

const knowledgeBase = [
  { source: "product_catalog", title: "SkillSprint Academy — Product Catalog", content: `SkillSprint Academy offers three tracks, each in two tiers:\n\n1. Data Analytics Track\n   - Self-paced (₹24,999): SQL, Excel, Power BI, 3 portfolio projects, community Discord, certificate.\n   - Mentor-led cohort (₹49,999): Everything in self-paced plus weekly live mentor sessions, 1-on-1 career coaching, placement support, mock interviews, resume review, 6-month placement guarantee.\n\n2. Full-Stack Track\n   - Self-paced (₹29,999): MERN stack, REST APIs, auth, cloud deployment, 3 projects, certificate.\n   - Mentor-led cohort (₹59,999): Everything in self-paced plus 12-week live cohort, mock technical interviews, code review, capstone with industry partner, placement cell.\n\n3. AI/ML Track\n   - Self-paced (₹34,999): Python, ML with scikit-learn & TensorFlow, NLP, LLM apps, RAG, 3 projects, certificate.\n   - Mentor-led cohort (₹69,999): Everything in self-paced plus industry capstone, weekly live sessions, 1-on-1 mentorship, research paper guidance, placement cell & referral network.` },
  { source: "pricing_policy", title: "Discount & Pricing Policy", content: `Discount Policy:\n- Early-bird discount: 10% off list price (available for upcoming cohorts only).\n- Student discount: 15% off (requires valid student ID claim).\n- Referral discount: 5% off (when referred by an existing student).\n- Maximum stackable discount: 20%.\n- Any discount request beyond 20% or any custom pricing MUST be escalated to a human sales manager.\n- EMI/installment plans: Available on mentor-led cohorts (3 or 6 months, no extra cost). Self-paced tracks are one-time payment only.` },
  { source: "objection_playbook", title: "Common Objection Handling Playbook", content: `1. "Too expensive." — Break down ROI, avg salary increase 40-60%, compare to college cost, mention EMI.\n2. "I'll think about it." — Ask what concern is holding them back, offer free counselling, share success story.\n3. "Competitor X is cheaper / better." — Differentiate on live mentorship, placement guarantee, small cohorts.\n4. "Will I actually get a job?" — 85% placement rate, guarantee, career support details.\n5. "I don't have time." — Self-paced has no deadlines, mentor-led needs 10-15 hrs/week, weekend batches.\n6. "Can you give me a bigger discount?" — Explain 20% cap, show qualifying discounts, offer escalation.` },
  { source: "company_info", title: "About SkillSprint Academy", content: `SkillSprint Academy is an online upskilling academy focused on tech careers. Founded in 2023, 2,000+ learners helped.\n\nKey facts:\n- 85% placement rate within 6 months (mentor-led cohort graduates)\n- Average salary increase: 40-60% post-completion\n- 50+ industry mentors from Google, Amazon, Microsoft, Flipkart\n- Cohort sizes capped at 30\n- Headquarters: Bangalore, India\n- Online with optional weekend meetups in Bangalore, Delhi, Mumbai` },
  { source: "competitor_comparison", title: "Competitor Comparison", content: `vs. Generic MOOCs (Coursera, Udemy): SkillSprint has live mentorship, placement support, project-based. Higher price but higher outcomes.\nvs. Coding bootcamps (Masai, Newton School): SkillSprint has flexible timing, no ISA, transparent pricing.\nvs. University programs: SkillSprint is 3-6 months, industry-focused, affordable.\nDifferentiators: Small cohort sizes, 1-on-1 mentorship, placement guarantee, industry capstone projects.` },
  { source: "faq", title: "Frequently Asked Questions", content: `Q: Can I switch tracks mid-course? A: Yes, within the first 2 weeks.\nQ: Refund policy? Full refund within 7 days if <20% content accessed.\nQ: Need prior experience? Self-paced starts from basics.\nQ: Placement guarantee? 100% tuition refund if no offer within 6 months (80%+ attendance, all projects).\nQ: Lifetime access? Yes, to all recorded content.\nQ: Tech requirements? Laptop with 8GB+ RAM and stable internet.` },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
interface SyntheticLead {
  name: string;
  email: string;
  phone?: string;
  segment: string;
  source: string;
  stage: string;
  score: number;
  recommendedProduct?: string;
  recommendedTier?: string;
  lastObjection?: string;
  conversionScore: number;
  conversations: Array<{
    channel: string;
    status: string;
    messages: Array<{ role: string; content: string }>;
    summary?: string;
  }>;
  events: Array<{ type: string; payload: any }>;
  followUps: Array<{ channel: string; status: string; scheduledFor: Date; content?: string }>;
}

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

const syntheticLeads: SyntheticLead[] = [
  {
    name: "Priya Sharma", email: "priya.sharma@example.com", phone: "+91-9876543210",
    segment: "CAREER_SWITCHER", source: "WEB_CHAT", stage: "CONVERTED", score: 92,
    recommendedProduct: "Data Analytics Track", recommendedTier: "Mentor-led cohort",
    conversionScore: 95,
    conversations: [{
      channel: "web_chat", status: "CLOSED",
      summary: "Career switcher from HR, interested in data analytics. Qualified quickly with strong intent. Applied EARLY10 + STUDENT15 discounts (20% cap). Generated payment link. Converted successfully.",
      messages: [
        { role: "USER", content: "Hi, I'm looking to switch from HR to data analytics. What programs do you have?" },
        { role: "ASSISTANT", content: "Welcome Priya! Great to hear you're interested in data analytics. We have two tiers: Self-paced at ₹24,999 and Mentor-led cohort at ₹49,999 with placement guarantee. Given you're switching careers, the mentor-led cohort would give you the best support. Can I ask about your timeline and budget?" },
        { role: "USER", content: "I want to start ASAP. The mentor-led sounds good but ₹50k is a lot. Any discounts?" },
        { role: "ASSISTANT", content: "I understand budget is a concern. You qualify for our early-bird discount of 10%, bringing it to ₹44,999. If you have a student ID from any recent course, you'd also get 15% — combined that's our max 20% discount, making it ₹39,999. Plus, we offer EMI over 3 or 6 months at no extra cost." },
        { role: "USER", content: "I did a short course last year. The 20% discount plus EMI sounds perfect. Let's do it!" },
        { role: "ASSISTANT", content: "Excellent! I've applied the 20% discount — your price is ₹39,999. I'll send you a payment link now. You can pay the full amount or choose EMI during checkout. Welcome aboard, Priya!" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 92, stage: "QUALIFIED" } },
      { type: "PAYMENT_LINK_CREATED", payload: { product: "Data Analytics Track", tier: "Mentor-led", amount: 39999 } },
      { type: "CONVERSATION_CLOSED", payload: { outcome: "converted" } },
    ],
    followUps: [],
  },
  {
    name: "Rahul Verma", email: "rahul.verma@example.com", phone: "+91-9876543211",
    segment: "STUDENT", source: "WEB_CHAT", stage: "NEGOTIATING", score: 75,
    recommendedProduct: "Full-Stack Track", recommendedTier: "Mentor-led cohort",
    lastObjection: "Too expensive", conversionScore: 68,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "What full-stack courses do you have?" },
        { role: "ASSISTANT", content: "Hi! We offer a Full-Stack Track in two tiers. The self-paced at ₹29,999 covers MERN stack with 3 projects. The mentor-led cohort at ₹59,999 adds live sessions, mock interviews, code review, and an industry capstone. What's your current background?" },
        { role: "USER", content: "I'm a 3rd year CS student. ₹60k is too expensive for me." },
        { role: "ASSISTANT", content: "Totally understand, Rahul. As a student, you qualify for our 15% student discount on the mentor-led (₹50,999). Or the self-paced at ₹29,999 is a great option — same curriculum, you just learn on your own schedule. The student discount brings it to ₹25,499. What matters more to you — the price or the mentorship and placement support?" },
        { role: "USER", content: "The placement guarantee is tempting. Can I get a bigger discount though? Maybe 30%?" },
        { role: "ASSISTANT", content: "I understand you'd like more of a discount. Unfortunately, 20% is the maximum I can authorize. However, I can escalate your request to our sales manager who might be able to work something out. Would you like me to do that, or would you like to explore the self-paced option with the student discount first?" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 75, stage: "NEGOTIATING" } },
    ],
    followUps: [
      { channel: "EMAIL", status: "SCHEDULED", scheduledFor: hoursAgo(-6), content: "Hi Rahul, following up on your interest in the Full-Stack Track. The next mentor-led cohort starts in 2 weeks — early-bird pricing ends soon!" },
    ],
  },
  {
    name: "Anita Desai", email: "anita.desai@example.com", phone: "+91-9876543212",
    segment: "WORKING_PROFESSIONAL", source: "REFERRAL", stage: "PITCHING", score: 65,
    recommendedProduct: "AI/ML Track", recommendedTier: "Mentor-led cohort",
    lastObjection: "I don't have time", conversionScore: 55,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "My colleague Priya recommended SkillSprint. I'm interested in AI/ML but I work full-time." },
        { role: "ASSISTANT", content: "Great to hear Priya referred you, Anita! Our AI/ML Track is perfect for working professionals. The self-paced option has no deadlines — you learn on your schedule. The mentor-led cohort needs about 10-15 hours per week with weekend live sessions. Many of our learners complete it alongside their jobs. What's your current role?" },
        { role: "USER", content: "I'm a data analyst at a fintech company. I want to move into ML engineering. But 10-15 hours per week sounds like a lot." },
        { role: "ASSISTANT", content: "Since you already have data analytics experience, you'll likely move through the first few modules faster. The 10-15 hours includes project work which you can pace. We also offer a weekend batch — sessions are Saturday mornings. Many working professionals like yourself find that manageable. Plus, you get the referral discount of 5% and potentially the early-bird 10% too." },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "referral", referredBy: "priya.sharma@example.com" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 65, stage: "PITCHING" } },
    ],
    followUps: [
      { channel: "EMAIL", status: "SENT", scheduledFor: daysAgo(1), content: "Hi Anita, here's a detailed syllabus for the AI/ML Track and a few success stories from working professionals like yourself." },
    ],
  },
  {
    name: "Vikram Patel", email: "vikram.patel@example.com",
    segment: "STUDENT", source: "WEB_CHAT", stage: "QUALIFYING", score: 40,
    conversionScore: 35,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "just browsing. what do you have?" },
        { role: "ASSISTANT", content: "Hey there! Welcome to SkillSprint Academy. We have three career tracks: Data Analytics, Full-Stack Development, and AI/ML. Each comes in self-paced or mentor-led formats. What field interests you most?" },
        { role: "USER", content: "not sure yet. maybe coding?" },
        { role: "ASSISTANT", content: "Coding is a great choice! Our Full-Stack Track teaches you the MERN stack — that's MongoDB, Express, React, and Node.js. You'd build 3 real projects. Can I ask — are you a student, working professional, or looking to switch careers? That helps me recommend the right fit." },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
    ],
    followUps: [],
  },
  {
    name: "Sneha Gupta", email: "sneha.gupta@example.com", phone: "+91-9876543214",
    segment: "CAREER_SWITCHER", source: "CSV_IMPORT", stage: "LOST", score: 55,
    recommendedProduct: "Data Analytics Track", recommendedTier: "Self-paced",
    lastObjection: "Competitor is cheaper", conversionScore: 15,
    conversations: [{
      channel: "web_chat", status: "CLOSED",
      summary: "Career switcher from teaching. Showed interest in Data Analytics but chose a competitor (Coursera) due to lower price. Tried to differentiate on placement support but prospect had already decided.",
      messages: [
        { role: "USER", content: "Hi, I'm a school teacher wanting to learn data analytics. How much does it cost?" },
        { role: "ASSISTANT", content: "Welcome Sneha! Our Data Analytics Track self-paced is ₹24,999, covering SQL, Excel, Power BI with 3 portfolio projects and a certificate. The mentor-led cohort at ₹49,999 adds live mentorship and placement guarantee. As a career switcher, the mentor-led gives you the best chance of landing a new role." },
        { role: "USER", content: "That's quite expensive. I found a Coursera specialization for $50." },
        { role: "ASSISTANT", content: "I understand the price difference is significant. The key difference is outcomes: our mentor-led graduates have an 85% placement rate within 6 months, with dedicated career coaching, resume reviews, and mock interviews. Coursera is excellent for learning, but doesn't offer placement support or the 1-on-1 mentorship. Would you like to compare features in detail?" },
        { role: "USER", content: "I think I'll go with Coursera for now. Thanks." },
        { role: "ASSISTANT", content: "Absolutely, Sneha. Coursera is a solid choice for self-learning. If you ever want more structured support or placement assistance down the line, we're here. Best of luck with your analytics journey!" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "csv_import" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 55, stage: "PITCHING" } },
      { type: "CONVERSATION_CLOSED", payload: { outcome: "lost", reason: "chose_competitor" } },
    ],
    followUps: [
      { channel: "EMAIL", status: "SENT", scheduledFor: daysAgo(5), content: "Hi Sneha, we've just launched a new batch with improved early-bird pricing. If you've reconsidered, we'd love to have you!" },
      { channel: "EMAIL", status: "CANCELLED", scheduledFor: daysAgo(2) },
    ],
  },
  {
    name: "Amit Joshi", email: "amit.joshi@example.com", phone: "+91-9876543215",
    segment: "WORKING_PROFESSIONAL", source: "WEB_CHAT", stage: "ESCALATED", score: 70,
    recommendedProduct: "Full-Stack Track", recommendedTier: "Mentor-led cohort",
    lastObjection: "Wants 40% discount", conversionScore: 50,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "I'm interested in the Full-Stack mentor-led cohort but I need a 40% corporate discount." },
        { role: "ASSISTANT", content: "Hi Amit! I appreciate your interest in the Full-Stack Mentor-led cohort (₹59,999). I can offer up to 20% discount — combining our available discount codes. For a 40% corporate discount, I'd need to escalate this to our sales manager who handles enterprise and corporate pricing. Shall I do that?" },
        { role: "USER", content: "Yes, please escalate. My company will sponsor 5 employees if the pricing works." },
        { role: "ASSISTANT", content: "That's a great opportunity! I'm escalating this to our sales manager right now with the details — 5-employee corporate enrollment for the Full-Stack Mentor-led cohort with a 40% discount request. Someone will reach out to you within 24 hours. Is this email the best way to reach you?" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 70, stage: "NEGOTIATING" } },
      { type: "ESCALATION_TRIGGERED", payload: { reason: "corporate_discount_40_percent", employees: 5 } },
    ],
    followUps: [
      { channel: "EMAIL", status: "SCHEDULED", scheduledFor: hoursAgo(-2), content: "Hi Amit, our sales manager will be in touch regarding the corporate enrollment pricing." },
    ],
  },
  {
    name: "Deepika Nair", email: "deepika.nair@example.com", phone: "+91-9876543216",
    segment: "CAREER_SWITCHER", source: "REFERRAL", stage: "QUALIFIED", score: 78,
    recommendedProduct: "AI/ML Track", recommendedTier: "Self-paced",
    conversionScore: 70,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "I heard about you from Priya. I'm a pharmacist and want to get into AI." },
        { role: "ASSISTANT", content: "Welcome Deepika! Priya is one of our success stories. As a pharmacist interested in AI, our AI/ML Track is perfect — healthcare AI is a booming field. The self-paced option at ₹34,999 covers Python, ML, NLP, and LLM apps. With your science background, you'd have a strong foundation. Want to know more about the curriculum?" },
        { role: "USER", content: "Yes, and what kind of projects would I build?" },
        { role: "ASSISTANT", content: "Great question! You'll build 3 projects: a machine learning prediction model, an NLP text classifier, and a RAG-based application using large language models. For your healthcare background, you could customize these to pharma/health data — like drug interaction prediction or medical text analysis. That makes your portfolio stand out." },
        { role: "USER", content: "That sounds amazing. Let me discuss with my family and get back." },
        { role: "ASSISTANT", content: "Absolutely, take your time! I'd suggest checking out our free webinar this Saturday on 'AI in Healthcare' — it might help with the decision. Shall I send you the registration link? Also, since Priya referred you, you'd get a 5% referral discount." },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "referral", referredBy: "priya.sharma@example.com" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 78, stage: "QUALIFIED" } },
      { type: "CALLBACK_BOOKED", payload: { date: hoursAgo(-48).toISOString(), reason: "wants to discuss with family" } },
    ],
    followUps: [
      { channel: "EMAIL", status: "SCHEDULED", scheduledFor: hoursAgo(-24), content: "Hi Deepika, here's the link to our free AI in Healthcare webinar this Saturday. Hope to see you there!" },
    ],
  },
  {
    name: "Karthik Reddy", email: "karthik.reddy@example.com",
    segment: "WORKING_PROFESSIONAL", source: "WEB_CHAT", stage: "PITCHING", score: 60,
    recommendedProduct: "Data Analytics Track", recommendedTier: "Mentor-led cohort",
    lastObjection: "Will I actually get a job?", conversionScore: 48,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "I keep seeing ads for data analytics courses. What makes yours different?" },
        { role: "ASSISTANT", content: "Great question, Karthik! Three things set us apart: 1) Small cohorts of max 30 students, so you get real attention. 2) Our mentor-led track has an 85% placement rate with a guarantee — if you don't get placed in 6 months, full refund. 3) Projects are built with real industry data, not toy datasets. What's driving your interest in data analytics?" },
        { role: "USER", content: "I'm an accountant and want to transition. But honestly, I'm skeptical about placement claims." },
        { role: "ASSISTANT", content: "Healthy skepticism is good! Here's how our placement guarantee works: complete 80%+ attendance, submit all projects, and if you don't receive a job offer within 6 months — 100% tuition refund. We publish our placement stats quarterly. 50+ of our mentors work at Google, Amazon, Flipkart. For accountants transitioning to analytics, the success rate is actually higher because you already have a numbers mindset." },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 60, stage: "PITCHING" } },
    ],
    followUps: [
      { channel: "EMAIL", status: "SENT", scheduledFor: daysAgo(2), content: "Hi Karthik, sharing our latest quarterly placement report and a testimonial from an accountant-turned-analyst." },
    ],
  },
  {
    name: "Meera Iyer", email: "meera.iyer@example.com", phone: "+91-9876543218",
    segment: "STUDENT", source: "WEB_CHAT", stage: "NEW", score: 10, conversionScore: 8,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "hi" },
        { role: "ASSISTANT", content: "Hi there! Welcome to SkillSprint Academy. I'm Sprint, your AI guide. I can help you explore our tech career tracks in Data Analytics, Full-Stack Development, and AI/ML. What brings you here today?" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
    ],
    followUps: [],
  },
  {
    name: "Rajesh Kumar", email: "rajesh.kumar@example.com", phone: "+91-9876543219",
    segment: "WORKING_PROFESSIONAL", source: "WEB_CHAT", stage: "CONVERTED", score: 88,
    recommendedProduct: "Full-Stack Track", recommendedTier: "Self-paced",
    conversionScore: 90,
    conversations: [{
      channel: "web_chat", status: "CLOSED",
      summary: "Working professional in IT support, wanted to move to development. Chose self-paced Full-Stack Track. Applied student discount. Quick conversion — knew what he wanted.",
      messages: [
        { role: "USER", content: "I work in IT support and want to become a developer. I've been learning JavaScript on my own." },
        { role: "ASSISTANT", content: "That's a great foundation, Rajesh! Our Full-Stack Track builds on JavaScript with the MERN stack. Since you have some JS experience, you'll likely progress faster through the early modules. The self-paced at ₹29,999 lets you learn alongside your job, and the mentor-led at ₹59,999 adds live sessions and placement support." },
        { role: "USER", content: "Self-paced works for me. I learn best on my own. Can I get the student discount?" },
        { role: "ASSISTANT", content: "The student discount (15%) requires a valid student ID. If you have one from any recent course or institution, it would bring the self-paced down to ₹25,499. Ready to enroll?" },
        { role: "USER", content: "I have an ID from a community college course. Let's go with the self-paced!" },
        { role: "ASSISTANT", content: "Perfect! Applied the 15% student discount — your price is ₹25,499 for the Full-Stack Self-paced Track. Here's your payment link. You'll get immediate access to all materials after payment. Welcome to SkillSprint!" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 88, stage: "QUALIFIED" } },
      { type: "PAYMENT_LINK_CREATED", payload: { product: "Full-Stack Track", tier: "Self-paced", amount: 25499 } },
      { type: "CONVERSATION_CLOSED", payload: { outcome: "converted" } },
    ],
    followUps: [],
  },
  {
    name: "Fatima Shaikh", email: "fatima.shaikh@example.com",
    segment: "CAREER_SWITCHER", source: "WEB_CHAT", stage: "QUALIFYING", score: 45,
    conversionScore: 40,
    conversations: [{
      channel: "web_chat", status: "ACTIVE",
      messages: [
        { role: "USER", content: "I'm a graphic designer. Would AI/ML be useful for me?" },
        { role: "ASSISTANT", content: "Absolutely, Fatima! AI is transforming design — generative AI, computer vision, and creative AI tools. Our AI/ML Track covers the fundamentals and you could apply them to design workflows. What specific aspects of AI interest you?" },
        { role: "USER", content: "I want to understand how AI image generation works, like Midjourney and Stable Diffusion." },
        { role: "ASSISTANT", content: "Perfect fit! Our AI/ML Track covers deep learning and neural networks which power those tools. You'd learn Python, then move into computer vision and generative models. With your design eye, you could build amazing AI-creative projects. Would you prefer self-paced or mentor-led?" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "QUALIFICATION_UPDATED", payload: { score: 45, stage: "QUALIFYING" } },
    ],
    followUps: [],
  },
  {
    name: "Suresh Menon", email: "suresh.menon@example.com", phone: "+91-9876543221",
    segment: "WORKING_PROFESSIONAL", source: "WEB_CHAT", stage: "LOST", score: 30,
    conversionScore: 5,
    conversations: [{
      channel: "web_chat", status: "CLOSED",
      summary: "Opted out of communications. Was receiving follow-ups and requested no further contact.",
      messages: [
        { role: "USER", content: "stop contacting me. I don't want any more messages." },
        { role: "ASSISTANT", content: "I completely understand, Suresh. I've processed your opt-out request right away. You will not receive any further communications from us. If you ever change your mind in the future, feel free to reach out. Have a great day!" },
      ],
    }],
    events: [
      { type: "LEAD_CREATED", payload: { source: "web_chat" } },
      { type: "CONVERSATION_STARTED", payload: { channel: "web_chat" } },
      { type: "OPT_OUT", payload: { reason: "user_requested" } },
      { type: "CONVERSATION_CLOSED", payload: { outcome: "opted_out" } },
    ],
    followUps: [
      { channel: "EMAIL", status: "CANCELLED", scheduledFor: daysAgo(1) },
    ],
  },
];

async function main() {
  console.log("Seeding database with enriched synthetic data...");

  const hashedPassword = await hash("admin123", 12);
  await prisma.adminUser.upsert({
    where: { email: "admin@skillsprint.com" },
    update: {},
    create: { email: "admin@skillsprint.com", hashedPassword, name: "Admin" },
  });
  console.log("Admin user created");

  for (const chunk of knowledgeBase) {
    await prisma.knowledgeChunk.upsert({
      where: { id: chunk.source },
      update: { content: chunk.content, title: chunk.title },
      create: { source: chunk.source, title: chunk.title, content: chunk.content, embedding: [] },
    });
  }
  console.log(`${knowledgeBase.length} knowledge chunks upserted`);

  let totalConvs = 0, totalMsgs = 0, totalEvents = 0, totalFollowUps = 0;

  for (const leadData of syntheticLeads) {
    const lead = await prisma.lead.upsert({
      where: { email: leadData.email },
      update: { name: leadData.name, phone: leadData.phone ?? null, segment: leadData.segment as any, source: leadData.source as any },
      create: { name: leadData.name, email: leadData.email, phone: leadData.phone ?? null, segment: leadData.segment as any, source: leadData.source as any, consentStatus: leadData.stage === "LOST" && leadData.events.some(e => e.type === "OPT_OUT") ? "OPTED_OUT" : "OPTED_IN" },
    });

    await prisma.leadState.upsert({
      where: { leadId: lead.id },
      update: { qualificationScore: leadData.score, stage: leadData.stage as any, recommendedProduct: leadData.recommendedProduct ?? null, recommendedTier: leadData.recommendedTier ?? null, lastObjection: leadData.lastObjection ?? null, conversionScore: leadData.conversionScore },
      create: { leadId: lead.id, qualificationScore: leadData.score, stage: leadData.stage as any, recommendedProduct: leadData.recommendedProduct ?? null, recommendedTier: leadData.recommendedTier ?? null, lastObjection: leadData.lastObjection ?? null, conversionScore: leadData.conversionScore },
    });

    for (const conv of leadData.conversations) {
      const conversation = await prisma.conversation.create({
        data: { leadId: lead.id, channel: conv.channel, status: conv.status as any, summary: conv.summary ?? null },
      });
      totalConvs++;

      for (let i = 0; i < conv.messages.length; i++) {
        const msg = conv.messages[i];
        await prisma.message.create({
          data: { conversationId: conversation.id, role: msg.role as any, content: msg.content, createdAt: new Date(now.getTime() - (conv.messages.length - i) * 30000) },
        });
        totalMsgs++;
      }
    }

    for (const event of leadData.events) {
      await prisma.event.create({
        data: { leadId: lead.id, type: event.type as any, payload: event.payload as any },
      });
      totalEvents++;
    }

    for (const fu of leadData.followUps) {
      await prisma.followUp.create({
        data: { leadId: lead.id, channel: fu.channel as any, status: fu.status as any, scheduledFor: fu.scheduledFor, context: fu.content ?? null, sentAt: fu.status === "SENT" ? fu.scheduledFor : null },
      });
      totalFollowUps++;
    }
  }

  // Seed AI call records for realistic metrics
  const models = ["gpt-4.1", "gpt-4.1-mini"];
  for (let i = 0; i < 25; i++) {
    const model = models[i % 3 === 0 ? 0 : 1];
    const isReasoning = model === "gpt-4.1";
    await prisma.aiCall.create({
      data: {
        model,
        promptTokens: isReasoning ? 800 + Math.floor(Math.random() * 1200) : 200 + Math.floor(Math.random() * 500),
        completionTokens: isReasoning ? 200 + Math.floor(Math.random() * 600) : 50 + Math.floor(Math.random() * 200),
        totalTokens: isReasoning ? 1200 + Math.floor(Math.random() * 1500) : 350 + Math.floor(Math.random() * 500),
        latencyMs: isReasoning ? 1500 + Math.floor(Math.random() * 3000) : 400 + Math.floor(Math.random() * 800),
        cost: isReasoning ? 0.003 + Math.random() * 0.015 : 0.0003 + Math.random() * 0.001,
        outcome: "stop",
        createdAt: new Date(now.getTime() - Math.floor(Math.random() * 3 * 24 * 60 * 60 * 1000)),
      },
    });
  }

  await prisma.event.create({
    data: { type: "LEAD_CREATED" as any, payload: { catalog: products, _type: "product_catalog_snapshot" } as any },
  });

  console.log(`\nSeed summary:`);
  console.log(`  ${syntheticLeads.length} leads (across all funnel stages)`);
  console.log(`  ${totalConvs} conversations with ${totalMsgs} messages`);
  console.log(`  ${totalEvents} events`);
  console.log(`  ${totalFollowUps} follow-ups`);
  console.log(`  25 AI call records`);
  console.log(`\nSeeding complete!`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
