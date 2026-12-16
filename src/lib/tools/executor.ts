import { prisma } from "@/lib/db";
import { PRODUCTS, getProduct, calculateDiscount } from "@/lib/products";
import { searchKnowledge } from "@/lib/ai/rag";
import type { Prisma } from "@prisma/client";

function toJson(val: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(val)) as Prisma.InputJsonValue;
}

export async function executeTool(
  toolName: string,
  args: Record<string, unknown>,
  leadId: string,
  conversationId: string
): Promise<string> {
  switch (toolName) {
    case "get_products":
      return JSON.stringify(
        PRODUCTS.map((p) => ({
          name: p.name,
          tier: p.tier,
          price: `₹${p.price.toLocaleString("en-IN")}`,
          description: p.description,
          features: p.features,
        }))
      );

    case "get_pricing": {
      const product = getProduct(args.product as string, args.tier as string);
      if (!product) {
        return JSON.stringify({ error: "Product not found. Available tracks: Data Analytics Track, Full-Stack Track, AI/ML Track. Tiers: Self-paced, Mentor-led cohort." });
      }
      return JSON.stringify({
        name: product.name,
        tier: product.tier,
        price: product.price,
        priceFormatted: `₹${product.price.toLocaleString("en-IN")}`,
        features: product.features,
      });
    }

    case "search_knowledge": {
      const results = await searchKnowledge(args.query as string);
      if (results.length === 0) {
        return JSON.stringify({ message: "No relevant information found." });
      }
      return JSON.stringify(
        results.map((r) => ({ title: r.title, content: r.content }))
      );
    }

    case "score_lead": {
      const budgetFit = Number(args.budget_fit) || 5;
      const goalClarity = Number(args.goal_clarity) || 5;
      const timelineUrgency = Number(args.timeline_urgency) || 5;
      const backgroundMatch = Number(args.background_match) || 5;
      const engagementLevel = Number(args.engagement_level) || 5;
      const score = Math.round(
        (budgetFit + goalClarity + timelineUrgency + backgroundMatch + engagementLevel) / 5 * 10
      );
      const stage = args.stage as string;

      await prisma.leadState.upsert({
        where: { leadId },
        update: {
          qualificationScore: score,
          stage: stage as never,
          recommendedProduct: (args.recommended_product as string) ?? null,
          recommendedTier: (args.recommended_tier as string) ?? null,
          conversionScore: score / 100,
        },
        create: {
          leadId,
          qualificationScore: score,
          stage: stage as never,
          recommendedProduct: (args.recommended_product as string) ?? null,
          recommendedTier: (args.recommended_tier as string) ?? null,
          conversionScore: score / 100,
        },
      });

      await prisma.event.create({
        data: {
          leadId,
          type: "QUALIFICATION_UPDATED",
          payload: toJson({ score, stage, signals: args }),
        },
      });

      return JSON.stringify({ score, stage, message: "Lead qualification updated." });
    }

    case "apply_discount": {
      const product = getProduct(args.product as string, args.tier as string);
      if (!product) {
        return JSON.stringify({ error: "Product not found." });
      }
      const codes = (args.discount_codes as string[]) ?? [];
      const result = calculateDiscount(product.price, codes);

      const eventType = result.needsEscalation ? "DISCOUNT_REJECTED" : "DISCOUNT_APPLIED";
      await prisma.event.create({
        data: {
          leadId,
          type: eventType,
          payload: { product: product.name, tier: product.tier, codes, result },
        },
      });

      if (result.needsEscalation) {
        return JSON.stringify({
          error: "Discount exceeds the 20% maximum policy. This requires human approval.",
          applied: result.applied,
          rejected: result.rejected,
          maxAllowed: "20%",
          needsEscalation: true,
        });
      }

      return JSON.stringify({
        originalPrice: product.price,
        discountPercent: result.totalPercent,
        finalPrice: result.finalPrice,
        finalPriceFormatted: `₹${result.finalPrice.toLocaleString("en-IN")}`,
        applied: result.applied,
      });
    }

    case "create_payment_link": {
      const amount = Number(args.amount);
      const paymentId = `pay_test_${Date.now()}`;
      const link = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/pay/${paymentId}?amount=${amount}&product=${encodeURIComponent(args.product as string)}&tier=${encodeURIComponent(args.tier as string)}`;

      await prisma.leadState.update({
        where: { leadId },
        data: { stage: "CONVERTED" },
      });

      await prisma.event.create({
        data: {
          leadId,
          type: "PAYMENT_LINK_CREATED",
          payload: toJson({ paymentId, amount, product: args.product, tier: args.tier, link }),
        },
      });

      return JSON.stringify({
        paymentId,
        link,
        amount,
        amountFormatted: `₹${amount.toLocaleString("en-IN")}`,
        status: "test_mode",
        message: "Payment link created (test mode). Share this with the lead.",
      });
    }

    case "book_callback": {
      await prisma.event.create({
        data: {
          leadId,
          type: "CALLBACK_BOOKED",
          payload: toJson({ datetime: args.preferred_datetime, notes: args.notes ?? "" }),
        },
      });

      return JSON.stringify({
        booked: true,
        datetime: args.preferred_datetime,
        message: "Counselling callback booked. Our team will reach out at the scheduled time.",
      });
    }

    case "schedule_followup": {
      const lead = await prisma.lead.findUnique({ where: { id: leadId } });
      if (lead?.consentStatus === "OPTED_OUT") {
        return JSON.stringify({
          error: "Cannot schedule follow-up — lead has opted out of communications.",
        });
      }

      await prisma.followUp.create({
        data: {
          leadId,
          scheduledFor: new Date(args.when as string),
          channel: (args.channel as "EMAIL" | "WEB_CHAT") ?? "EMAIL",
          context: (args.context as string) ?? "",
        },
      });

      await prisma.event.create({
        data: {
          leadId,
          type: "FOLLOWUP_SCHEDULED",
          payload: toJson({ when: args.when, channel: args.channel, context: args.context }),
        },
      });

      return JSON.stringify({
        scheduled: true,
        when: args.when,
        channel: args.channel,
        message: "Follow-up scheduled. The system will automatically reach out.",
      });
    }

    case "escalate_to_human": {
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { status: "ESCALATED" },
      });

      await prisma.leadState.update({
        where: { leadId },
        data: { stage: "ESCALATED" },
      });

      await prisma.event.create({
        data: {
          leadId,
          type: "ESCALATION_TRIGGERED",
          payload: toJson({ reason: args.reason, priority: args.priority ?? "MEDIUM" }),
        },
      });

      return JSON.stringify({
        escalated: true,
        reason: args.reason,
        message:
          "I've escalated this to our sales team. A human representative will reach out to you shortly. Is there anything else I can help with in the meantime?",
      });
    }

    case "set_consent": {
      const emailConsent = Boolean(args.email_consent);
      await prisma.lead.update({
        where: { id: leadId },
        data: {
          consentStatus: emailConsent ? "OPTED_IN" : "OPTED_OUT",
        },
      });

      await prisma.event.create({
        data: {
          leadId,
          type: "CONSENT_UPDATED",
          payload: toJson({ email_consent: emailConsent, sms_consent: args.sms_consent ?? false }),
        },
      });

      return JSON.stringify({
        updated: true,
        consent: { email: emailConsent },
        message: "Your communication preferences have been updated.",
      });
    }

    case "opt_out": {
      await prisma.lead.update({
        where: { id: leadId },
        data: {
          consentStatus: "OPTED_OUT",
          optOutAt: new Date(),
        },
      });

      await prisma.followUp.updateMany({
        where: { leadId, status: "SCHEDULED" },
        data: { status: "CANCELLED" },
      });

      await prisma.event.create({
        data: {
          leadId,
          type: "OPT_OUT",
          payload: { timestamp: new Date().toISOString() },
        },
      });

      return JSON.stringify({
        optedOut: true,
        message:
          "You've been opted out of all future communications. All scheduled follow-ups have been cancelled. If you change your mind, you can always reach out to us again.",
      });
    }

    default:
      return JSON.stringify({ error: `Unknown tool: ${toolName}` });
  }
}
