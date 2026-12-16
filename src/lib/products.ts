export interface Product {
  name: string;
  tier: string;
  price: number;
  description: string;
  features: string[];
}

export const PRODUCTS: Product[] = [
  {
    name: "Data Analytics Track",
    tier: "Self-paced",
    price: 24999,
    description: "Master SQL, Excel, Power BI, and build a portfolio.",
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
    description: "Live mentorship, placement support, and everything in self-paced.",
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
    description: "Learn MERN stack development, deployment, and build 3 real projects.",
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
    description: "Live cohort with mock interviews and everything in self-paced.",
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
    description: "Python, Machine Learning, and LLM application development.",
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
    description: "Capstone project with placement cell access and everything in self-paced.",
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
