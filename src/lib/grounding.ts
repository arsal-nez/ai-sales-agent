import { PRODUCTS } from "./products";

export interface GroundingResult {
  passed: boolean;
  flags: GroundingFlag[];
}

export interface GroundingFlag {
  type: "invented_price" | "unapproved_discount" | "false_feature" | "made_up_product";
  detail: string;
  severity: "block" | "warn";
}

const VALID_PRICES = new Set(PRODUCTS.map((p) => p.price));
const VALID_PRODUCT_NAMES = new Set(PRODUCTS.map((p) => p.name.toLowerCase()));
const MAX_DISCOUNT_PERCENT = 20;

export function checkGrounding(agentResponse: string): GroundingResult {
  const flags: GroundingFlag[] = [];

  const priceMatches = agentResponse.match(/₹\s?([\d,]+)/g);
  if (priceMatches) {
    for (const match of priceMatches) {
      const numStr = match.replace(/[₹,\s]/g, "");
      const num = parseInt(numStr, 10);
      if (num > 1000 && !isKnownPrice(num)) {
        flags.push({
          type: "invented_price",
          detail: `Price ₹${num.toLocaleString("en-IN")} does not match any product or discounted price in the catalog`,
          severity: "block",
        });
      }
    }
  }

  const discountMatches = agentResponse.match(/(\d{2,3})\s*%\s*(?:off|discount)/gi);
  if (discountMatches) {
    for (const match of discountMatches) {
      const pctStr = match.match(/(\d+)/);
      if (pctStr) {
        const pct = parseInt(pctStr[1], 10);
        if (pct > MAX_DISCOUNT_PERCENT && pct < 100) {
          flags.push({
            type: "unapproved_discount",
            detail: `${pct}% discount exceeds the max ${MAX_DISCOUNT_PERCENT}% policy`,
            severity: "block",
          });
        }
      }
    }
  }

  const trackNames = ["data science", "blockchain", "cyber security", "devops", "cloud"];
  for (const name of trackNames) {
    if (agentResponse.toLowerCase().includes(name) && !VALID_PRODUCT_NAMES.has(name)) {
      flags.push({
        type: "made_up_product",
        detail: `"${name}" is not in the product catalog`,
        severity: "warn",
      });
    }
  }

  return {
    passed: flags.filter((f) => f.severity === "block").length === 0,
    flags,
  };
}

function isKnownPrice(price: number): boolean {
  if (VALID_PRICES.has(price)) return true;
  for (const basePrice of VALID_PRICES) {
    for (let discount = 5; discount <= MAX_DISCOUNT_PERCENT; discount += 5) {
      const discounted = Math.round(basePrice * (1 - discount / 100));
      if (Math.abs(discounted - price) < 10) return true;
    }
  }
  return false;
}

export const GROUNDING_FALLBACK =
  "I want to make sure I give you accurate information. Let me double-check that for you — could you give me a moment? Or I can connect you with our team for the most precise details.";
