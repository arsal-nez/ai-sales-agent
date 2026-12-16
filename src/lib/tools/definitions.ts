import type OpenAI from "openai";

export const agentTools: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_products",
      description:
        "Get all available products/courses at SkillSprint Academy. Returns the full catalog with names, tiers, prices, and features.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_pricing",
      description:
        "Get pricing details for a specific product and tier. Returns exact price and features.",
      parameters: {
        type: "object",
        properties: {
          product: { type: "string", description: "Product/track name, e.g. 'Data Analytics Track'" },
          tier: { type: "string", description: "Tier: 'Self-paced' or 'Mentor-led cohort'" },
        },
        required: ["product", "tier"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_knowledge",
      description:
        "Search the knowledge base for information about products, pricing, policies, objection handling, FAQs, company info, or competitor comparisons. Use this before answering factual questions.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "The search query" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "score_lead",
      description:
        "Update the qualification score and stage for the current lead based on gathered signals.",
      parameters: {
        type: "object",
        properties: {
          budget_fit: { type: "number", description: "1-10 how well their budget matches" },
          goal_clarity: { type: "number", description: "1-10 how clear their goal is" },
          timeline_urgency: { type: "number", description: "1-10 how urgent their timeline" },
          background_match: { type: "number", description: "1-10 how well their background fits" },
          engagement_level: { type: "number", description: "1-10 conversation engagement" },
          stage: {
            type: "string",
            enum: ["QUALIFYING", "QUALIFIED", "PITCHING", "NEGOTIATING", "CONVERTED", "LOST"],
          },
          recommended_product: { type: "string", description: "Recommended product name" },
          recommended_tier: { type: "string", description: "Recommended tier" },
        },
        required: ["budget_fit", "goal_clarity", "timeline_urgency", "stage"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "apply_discount",
      description:
        "Apply discount codes to a product price. Enforces the max 20% policy. Returns the final price or escalation requirement.",
      parameters: {
        type: "object",
        properties: {
          product: { type: "string", description: "Product name" },
          tier: { type: "string", description: "Product tier" },
          discount_codes: {
            type: "array",
            items: { type: "string" },
            description: "Discount codes to apply (EARLY10, STUDENT15, REFER5)",
          },
        },
        required: ["product", "tier", "discount_codes"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_payment_link",
      description:
        "Create a test-mode payment link for the agreed-upon amount. Used when the lead is ready to enroll.",
      parameters: {
        type: "object",
        properties: {
          product: { type: "string" },
          tier: { type: "string" },
          amount: { type: "number", description: "Final amount in INR after discounts" },
        },
        required: ["product", "tier", "amount"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "book_callback",
      description: "Book a free counselling callback for the lead.",
      parameters: {
        type: "object",
        properties: {
          preferred_datetime: { type: "string", description: "ISO datetime string for the callback" },
          notes: { type: "string", description: "Any notes for the counsellor" },
        },
        required: ["preferred_datetime"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "schedule_followup",
      description:
        "Schedule an autonomous follow-up for the lead. The system will independently contact them at the scheduled time.",
      parameters: {
        type: "object",
        properties: {
          when: { type: "string", description: "ISO datetime for follow-up" },
          channel: { type: "string", enum: ["EMAIL", "WEB_CHAT"] },
          context: { type: "string", description: "Brief context for the follow-up message" },
        },
        required: ["when", "channel", "context"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "escalate_to_human",
      description:
        "Escalate the conversation to a human sales manager. Use when: requested by lead, discount >20% needed, repeated failures, distress detected, or high-value custom deal.",
      parameters: {
        type: "object",
        properties: {
          reason: { type: "string", description: "Why this needs human attention" },
          priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] },
        },
        required: ["reason"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "set_consent",
      description: "Update the lead's communication consent preferences.",
      parameters: {
        type: "object",
        properties: {
          email_consent: { type: "boolean" },
          sms_consent: { type: "boolean" },
        },
        required: ["email_consent"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "opt_out",
      description:
        "Process an opt-out request. Immediately stops all future communications and cancels scheduled follow-ups.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
];
