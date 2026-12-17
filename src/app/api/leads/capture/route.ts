import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const captureSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  source: z.enum(["WEB_CHAT", "CSV_IMPORT", "API", "REFERRAL"]).default("API"),
  segment: z.enum(["CAREER_SWITCHER", "STUDENT", "WORKING_PROFESSIONAL"]).optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = captureSchema.parse(body);

    const lead = await prisma.lead.upsert({
      where: { email: data.email },
      update: {
        name: data.name,
        phone: data.phone ?? undefined,
        segment: data.segment as never ?? undefined,
        source: data.source as never,
      },
      create: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        segment: data.segment as never ?? undefined,
        source: data.source as never,
      },
    });

    await prisma.event.create({
      data: {
        leadId: lead.id,
        type: "LEAD_CREATED",
        payload: {
          source: data.source,
          utmSource: data.utmSource ?? null,
          utmMedium: data.utmMedium ?? null,
          utmCampaign: data.utmCampaign ?? null,
        },
      },
    });

    // Sync to HubSpot if configured
    if (process.env.HUBSPOT_API_KEY) {
      fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.HUBSPOT_API_KEY}`,
        },
        body: JSON.stringify({
          properties: {
            email: data.email,
            firstname: data.name.split(" ")[0],
            lastname: data.name.split(" ").slice(1).join(" ") || undefined,
            phone: data.phone,
            lifecyclestage: "lead",
            hs_lead_status: "NEW",
          },
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ id: lead.id, email: lead.email, created: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to capture lead" }, { status: 500 });
  }
}
