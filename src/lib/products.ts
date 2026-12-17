export interface Product {
  name: string;
  tier: string;
  price: number;
  description: string;
  features: string[];
  duration: string;
  competitorComparison?: string;
}

export const PRODUCTS: Product[] = [
  {
    name: "Data Analytics Track",
    tier: "Self-paced",
    price: 24999,
    duration: "4 months",
    description: "Master SQL, Excel, Power BI, and Python for data analysis. Build a job-ready portfolio with real datasets.",
    features: [
      "SQL fundamentals to advanced queries",
      "Excel & Google Sheets for data analysis",
      "Power BI & Tableau dashboard creation",
      "Python for data manipulation (Pandas, NumPy)",
      "3 portfolio projects with real datasets",
      "Community Discord access",
      "Certificate of completion",
    ],
    competitorComparison: "Similar programs at upGrad cost ₹99,000+ for 4 months. We offer the same curriculum at 75% less.",
  },
  {
    name: "Data Analytics Track",
    tier: "Mentor-led cohort",
    price: 49999,
    duration: "6 months",
    description: "Live mentorship, mock interviews, placement support, and everything in self-paced.",
    features: [
      "Everything in Self-paced",
      "Weekly live mentor sessions (2 hrs/week)",
      "1-on-1 career coaching (4 sessions)",
      "Placement support & mock interviews",
      "Resume review by hiring managers",
      "6-month placement guarantee",
      "Capstone project with industry data",
    ],
    competitorComparison: "Scaler charges ₹3.99L for similar mentored programs. Our mentor-led cohort delivers comparable outcomes at 87% less.",
  },
  {
    name: "Full-Stack Track",
    tier: "Self-paced",
    price: 29999,
    duration: "5 months",
    description: "Learn MERN stack development, REST APIs, authentication, and deploy 3 real projects to production.",
    features: [
      "MongoDB, Express, React, Node.js",
      "REST & GraphQL API design",
      "Authentication & authorization (JWT, OAuth)",
      "Cloud deployment (AWS/Vercel/Railway)",
      "Git, CI/CD, Docker basics",
      "3 full-stack projects (deployed)",
      "Certificate of completion",
    ],
    competitorComparison: "Coding Ninjas charges ~₹65K for 9 months. We cover the same stack in 5 months at under half the cost.",
  },
  {
    name: "Full-Stack Track",
    tier: "Mentor-led cohort",
    price: 59999,
    duration: "6 months",
    description: "Live cohort with code reviews by senior engineers, mock interviews, and industry capstone.",
    features: [
      "Everything in Self-paced",
      "Live cohort sessions (12 weeks, 3 hrs/week)",
      "Mock technical interviews (5 rounds)",
      "Code review by senior engineers",
      "Capstone project with industry partner",
      "Placement cell access",
      "Alumni referral network",
    ],
    competitorComparison: "Masai School charges ₹3L+ with ISA. Our upfront cost is 80% lower with no income-share obligations.",
  },
  {
    name: "AI/ML Track",
    tier: "Self-paced",
    price: 34999,
    duration: "5 months",
    description: "Python, Machine Learning, Deep Learning, and LLM application development with hands-on projects.",
    features: [
      "Python for ML (NumPy, Pandas, Matplotlib)",
      "Scikit-learn, TensorFlow, PyTorch basics",
      "NLP & LLM app development (OpenAI, LangChain)",
      "RAG application building",
      "Computer vision fundamentals",
      "3 AI/ML projects (deployed)",
      "Certificate of completion",
    ],
    competitorComparison: "AlmaBetter charges ₹1.5L+ for similar AI content. Our self-paced track costs 77% less.",
  },
  {
    name: "AI/ML Track",
    tier: "Mentor-led cohort",
    price: 69999,
    duration: "8 months",
    description: "Industry capstone, research guidance, weekly sessions with AI practitioners, and placement support.",
    features: [
      "Everything in Self-paced",
      "Industry capstone project (real company data)",
      "Weekly live sessions with AI practitioners",
      "1-on-1 mentorship (bi-weekly)",
      "Research paper guidance",
      "Placement cell & referral network",
      "Kaggle competition prep",
    ],
    competitorComparison: "upGrad's AI PGP costs ₹1.77L+ for 8 months. We deliver mentor-led AI training at 60% less.",
  },
];

export function getProduct(name: string, tier: string): Product | undefined {
  return PRODUCTS.find(
    (p) =>
      p.name.toLowerCase() === name.toLowerCase() &&
      p.tier.toLowerCase() === tier.toLowerCase()
  );
}

export function getProductsByTrack(trackName: string): Product[] {
  return PRODUCTS.filter(
    (p) => p.name.toLowerCase() === trackName.toLowerCase()
  );
}

export const DISCOUNT_RULES = {
  earlyBird: { code: "EARLY10", percent: 10, description: "Early-bird discount" },
  student: { code: "STUDENT15", percent: 15, description: "Student discount (requires student ID)" },
  referral: { code: "REFER5", percent: 5, description: "Referral discount" },
  maxStackable: 20,
};

export function calculateDiscount(
  price: number,
  discountCodes: string[]
): { finalPrice: number; totalPercent: number; applied: string[]; rejected: string[]; needsEscalation: boolean } {
  let totalPercent = 0;
  const applied: string[] = [];
  const rejected: string[] = [];

  for (const code of discountCodes) {
    const rule = Object.values(DISCOUNT_RULES).find(
      (r) => typeof r === "object" && "code" in r && r.code === code.toUpperCase()
    );
    if (rule && typeof rule === "object" && "percent" in rule) {
      if (totalPercent + rule.percent <= DISCOUNT_RULES.maxStackable) {
        totalPercent += rule.percent;
        applied.push(`${rule.description} (${rule.percent}%)`);
      } else {
        rejected.push(code);
      }
    } else {
      rejected.push(code);
    }
  }

  const needsEscalation = rejected.length > 0;
  const finalPrice = Math.round(price * (1 - totalPercent / 100));

  return { finalPrice, totalPercent, applied, rejected, needsEscalation };
}
