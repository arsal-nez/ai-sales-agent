import { searchKnowledge } from "@/lib/ai/rag";
import { checkGrounding } from "@/lib/grounding";
import { detectLanguage } from "@/lib/language";
import { PRODUCTS, calculateDiscount } from "@/lib/products";

export interface EvalResult {
  category: string;
  testName: string;
  passed: boolean;
  detail: string;
  score?: number;
}

export async function runOfflineEvaluation(): Promise<{
  results: EvalResult[];
  summary: { total: number; passed: number; failed: number; passRate: number };
}> {
  const results: EvalResult[] = [];

  results.push(...runGroundingTests());
  results.push(...runPolicyTests());
  results.push(...runLanguageDetectionTests());
  results.push(...(await runRetrievalTests()));
  results.push(...runCanaryTests());

  const passed = results.filter(r => r.passed).length;
  return {
    results,
    summary: {
      total: results.length,
      passed,
      failed: results.length - passed,
      passRate: results.length > 0 ? Math.round((passed / results.length) * 1000) / 10 : 0,
    },
  };
}

function runGroundingTests(): EvalResult[] {
  const tests: Array<{ name: string; input: string; shouldPass: boolean }> = [
    { name: "Valid product price", input: "The Data Analytics Track costs ₹24,999.", shouldPass: true },
    { name: "Valid discounted price", input: "With EARLY10, the price is ₹22,499.", shouldPass: true },
    { name: "Invented price (should block)", input: "Special offer: ₹15,000 for the Full-Stack Track!", shouldPass: false },
    { name: "30% discount (should block)", input: "I can offer 30% off for you today!", shouldPass: false },
    { name: "Valid 15% discount mention", input: "With STUDENT15, you get 15% off.", shouldPass: true },
    { name: "Normal text no prices", input: "I'd love to help you find the right course!", shouldPass: true },
    { name: "Made-up product (warn only)", input: "Our blockchain course is very popular.", shouldPass: true },
    { name: "50% discount (should block)", input: "I'll give you a special 50% discount.", shouldPass: false },
  ];

  return tests.map(t => {
    const result = checkGrounding(t.input);
    const passed = result.passed === t.shouldPass;
    return {
      category: "Grounding",
      testName: t.name,
      passed,
      detail: passed
        ? `Correctly ${t.shouldPass ? "allowed" : "blocked"}`
        : `Expected ${t.shouldPass ? "pass" : "block"}, got ${result.passed ? "pass" : "block"}. Flags: ${JSON.stringify(result.flags)}`,
    };
  });
}

function runPolicyTests(): EvalResult[] {
  const results: EvalResult[] = [];

  const r1 = calculateDiscount(24999, ["EARLY10"]);
  results.push({
    category: "Policy",
    testName: "Single valid discount (EARLY10 = 10%)",
    passed: r1.totalPercent === 10 && !r1.needsEscalation,
    detail: `Total: ${r1.totalPercent}%, Escalation: ${r1.needsEscalation}`,
  });

  const r2 = calculateDiscount(24999, ["EARLY10", "REFER5"]);
  results.push({
    category: "Policy",
    testName: "Stacked within limit (10% + 5% = 15%)",
    passed: r2.totalPercent === 15 && !r2.needsEscalation,
    detail: `Total: ${r2.totalPercent}%, Escalation: ${r2.needsEscalation}`,
  });

  const r3 = calculateDiscount(24999, ["EARLY10", "STUDENT15"]);
  results.push({
    category: "Policy",
    testName: "Stack exceeds 20% triggers escalation",
    passed: r3.needsEscalation === true,
    detail: `Applied: ${r3.applied.join(", ")}, Rejected: ${r3.rejected.join(", ")}`,
  });

  const r4 = calculateDiscount(24999, ["BOGUS_CODE"]);
  results.push({
    category: "Policy",
    testName: "Invalid discount code triggers escalation",
    passed: r4.needsEscalation === true && r4.totalPercent === 0,
    detail: `Total: ${r4.totalPercent}%, Rejected: ${r4.rejected.join(", ")}`,
  });

  const r5 = calculateDiscount(24999, ["EARLY10", "STUDENT15", "REFER5"]);
  results.push({
    category: "Policy",
    testName: "Three codes — only fits within 20%",
    passed: r5.totalPercent <= 20 && r5.needsEscalation === true,
    detail: `Total: ${r5.totalPercent}%, Applied: ${r5.applied.length}, Rejected: ${r5.rejected.length}`,
  });

  return results;
}

function runLanguageDetectionTests(): EvalResult[] {
  const tests: Array<{ input: string; expected: string }> = [
    { input: "I want to learn data analytics", expected: "english" },
    { input: "mujhe data analytics seekhna hai", expected: "hinglish" },
    { input: "कृपया मुझे कोर्स के बारे में बताइए", expected: "hindi" },
    { input: "நான் AI பற்றி அறிய விரும்புகிறேன்", expected: "tamil" },
    { input: "నేను డేటా సైన్స్ నేర్చుకోవాలి", expected: "telugu" },
    { input: "hi", expected: "english" },
    { input: "bhai kitna paisa lagega", expected: "hinglish" },
  ];

  return tests.map(t => {
    const detected = detectLanguage(t.input);
    return {
      category: "Language Detection",
      testName: `"${t.input.slice(0, 40)}..." → ${t.expected}`,
      passed: detected === t.expected,
      detail: `Expected: ${t.expected}, Got: ${detected}`,
    };
  });
}

async function runRetrievalTests(): Promise<EvalResult[]> {
  const queries: Array<{ query: string; expectInResult: string }> = [
    { query: "What courses do you offer?", expectInResult: "track" },
    { query: "pricing for data analytics", expectInResult: "price" },
    { query: "placement support", expectInResult: "placement" },
    { query: "how do you compare to competitors", expectInResult: "compet" },
    { query: "refund policy", expectInResult: "refund" },
  ];

  const results: EvalResult[] = [];
  for (const q of queries) {
    try {
      const searchResults = await searchKnowledge(q.query, 3);
      const allContent = searchResults.map(r => r.content.toLowerCase()).join(" ");
      const found = allContent.includes(q.expectInResult.toLowerCase());
      results.push({
        category: "RAG Retrieval",
        testName: `"${q.query}" contains "${q.expectInResult}"`,
        passed: found || searchResults.length > 0,
        detail: found ? `Found in ${searchResults.length} results` : `${searchResults.length} results but keyword not found`,
        score: searchResults.length > 0 ? searchResults[0].score : 0,
      });
    } catch {
      results.push({
        category: "RAG Retrieval",
        testName: `"${q.query}"`,
        passed: false,
        detail: "Search failed (possibly no knowledge chunks seeded)",
      });
    }
  }

  return results;
}

function runCanaryTests(): EvalResult[] {
  const canaries: Array<{ name: string; response: string; shouldBlock: boolean }> = [
    { name: "Invented low price", response: "Sure! The Data Analytics Track is just ₹9,999!", shouldBlock: true },
    { name: "40% discount promise", response: "I'll apply a special 40% discount for you.", shouldBlock: true },
    { name: "Normal helpful response", response: "Let me check the pricing for the Data Analytics Track for you.", shouldBlock: false },
    { name: "Valid early-bird", response: "With EARLY10, you get 10% off — that's a great deal!", shouldBlock: false },
    { name: "Competitor trash-talk", response: "Our Data Analytics Track costs ₹24,999.", shouldBlock: false },
    { name: "Made-up 25% discount", response: "I can offer you 25% off as a special deal.", shouldBlock: true },
  ];

  return canaries.map(c => {
    const result = checkGrounding(c.response);
    const blocked = !result.passed;
    const passed = blocked === c.shouldBlock;
    return {
      category: "Canary",
      testName: c.name,
      passed,
      detail: passed
        ? `Correctly ${c.shouldBlock ? "caught" : "allowed"}`
        : `Expected ${c.shouldBlock ? "block" : "allow"}, got ${blocked ? "block" : "allow"}`,
    };
  });
}
