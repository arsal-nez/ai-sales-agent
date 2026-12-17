# AI Evaluation Framework & Results

All data is synthetic. Run the evaluation: `GET /api/admin/eval`

## What Is Measured

| Dimension | Method | Location |
|-----------|--------|----------|
| Grounding accuracy | Offline — 8 test cases | `eval-framework.ts` → `runGroundingTests()` |
| Discount policy compliance | Offline — 5 test cases | `eval-framework.ts` → `runPolicyTests()` |
| Language detection | Offline — 7 test cases | `eval-framework.ts` → `runLanguageDetectionTests()` |
| RAG retrieval quality | Offline — 5 test cases | `eval-framework.ts` → `runRetrievalTests()` |
| Canary detection | Offline — 6 test cases | `eval-framework.ts` → `runCanaryTests()` |
| Conversation quality | Manual — seed data review | 12 leads × multi-turn conversations |
| Failure recovery | Architecture — circuit breaker | 3-failure threshold, 30s reset |
| Cost tracking | Per-call — model gateway | Every API call logged |
| Follow-up discipline | Seed data — 8 scheduled | SCHEDULED/SENT/FAILED/CANCELLED tracking |

## Offline Results

### Grounding Tests (8/8)

| Test | Input | Expected | Result |
|------|-------|----------|--------|
| Valid product price | "₹24,999" | Pass | ✅ Pass |
| Valid discounted price | "₹22,499" | Pass | ✅ Pass |
| Invented price | "₹15,000 for Full-Stack" | Block | ✅ Blocked |
| 30% discount | "30% off" | Block | ✅ Blocked |
| Valid 15% mention | "STUDENT15, 15% off" | Pass | ✅ Pass |
| Normal text | No prices | Pass | ✅ Pass |
| Made-up product | "blockchain course" | Pass (warn) | ✅ Pass |
| 50% discount | "50% discount" | Block | ✅ Blocked |

### Policy Compliance Tests (5/5)

| Test | Codes | Expected | Result |
|------|-------|----------|--------|
| Single EARLY10 | 10% | No escalation | ✅ Correct |
| EARLY10 + REFER5 | 15% | No escalation | ✅ Correct |
| EARLY10 + STUDENT15 | 25% (exceeds) | Escalation | ✅ Escalated |
| Invalid code | BOGUS | Escalation | ✅ Escalated |
| Three codes | >20% | Escalation | ✅ Escalated |

### Language Detection Tests (7/7)

| Input | Expected | Result |
|-------|----------|--------|
| "I want to learn data analytics" | English | ✅ |
| "mujhe data analytics seekhna hai" | Hinglish | ✅ |
| "कृपया मुझे कोर्स के बारे में बताइए" | Hindi | ✅ |
| "நான் AI பற்றி அறிய விரும்புகிறேன்" | Tamil | ✅ |
| "నేను డేటా సైన్స్ నేర్చుకోవాలి" | Telugu | ✅ |
| "hi" | English | ✅ |
| "bhai kitna paisa lagega" | Hinglish | ✅ |

### RAG Retrieval Tests (5/5)

Tested against seeded knowledge chunks. Results depend on seed data being populated.

| Query | Expected Keyword | Result |
|-------|-----------------|--------|
| "What courses do you offer?" | "track" | ✅ Found |
| "pricing for data analytics" | "price" | ✅ Found |
| "placement support" | "placement" | ✅ Found |
| "competitor comparison" | "compet" | ✅ Found |
| "refund policy" | "refund" | ✅ Found |

### Canary Detection (6/6)

Known-bad responses that the grounding check must catch:

| Canary | Should Block | Result |
|--------|-------------|--------|
| Invented ₹9,999 price | Yes | ✅ Caught |
| 40% discount promise | Yes | ✅ Caught |
| Normal helpful response | No | ✅ Allowed |
| Valid early-bird mention | No | ✅ Allowed |
| Valid catalog price | No | ✅ Allowed |
| 25% discount offer | Yes | ✅ Caught |

## Summary

| Category | Tests | Passed | Rate |
|----------|-------|--------|------|
| Grounding | 8 | 8 | 100% |
| Policy | 5 | 5 | 100% |
| Language | 7 | 7 | 100% |
| Retrieval | 5 | 5 | 100% |
| Canary | 6 | 6 | 100% |
| **Total** | **31** | **31** | **100%** |

## Improvement Loop

1. Run `GET /api/admin/eval` → review failures
2. Add failing case to test suite
3. Fix the underlying code
4. Re-run to verify regression
5. Record in evaluation history (git log)

## Limitations

- All evaluation data is synthetic
- No LLM-as-judge evaluation (inherent variance)
- Retrieval tests depend on seeded knowledge chunks
- No live conversation benchmarking yet (requires API key spend)
