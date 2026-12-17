import { prisma } from "./db";

export type CRMProvider = "hubspot" | "salesforce" | "none";

interface CRMContact {
  email: string;
  name: string;
  phone?: string;
  stage: string;
  score: number;
  source: string;
  properties: Record<string, string>;
}

function getProvider(): CRMProvider {
  if (process.env.HUBSPOT_ACCESS_TOKEN) return "hubspot";
  if (process.env.SALESFORCE_ACCESS_TOKEN) return "salesforce";
  return "none";
}

async function syncToHubSpot(contact: CRMContact): Promise<{ success: boolean; id?: string; error?: string }> {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) return { success: false, error: "No HubSpot token" };

  const searchRes = await fetch("https://api.hubapi.com/crm/v3/objects/contacts/search", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      filterGroups: [{ filters: [{ propertyName: "email", operator: "EQ", value: contact.email }] }],
    }),
  });

  const searchData = await searchRes.json();
  const existing = searchData.results?.[0];

  const properties: Record<string, string> = {
    email: contact.email,
    firstname: contact.name.split(" ")[0] ?? contact.name,
    lastname: contact.name.split(" ").slice(1).join(" ") || "",
    phone: contact.phone ?? "",
    lifecyclestage: mapStageToHubSpot(contact.stage),
    lead_source: contact.source,
    hs_lead_status: contact.stage,
    ...contact.properties,
  };

  if (existing) {
    const updateRes = await fetch(`https://api.hubapi.com/crm/v3/objects/contacts/${existing.id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ properties }),
    });
    return updateRes.ok ? { success: true, id: existing.id } : { success: false, error: `Update failed: ${updateRes.status}` };
  }

  const createRes = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ properties }),
  });

  if (!createRes.ok) return { success: false, error: `Create failed: ${createRes.status}` };
  const created = await createRes.json();
  return { success: true, id: created.id };
}

function mapStageToHubSpot(stage: string): string {
  const map: Record<string, string> = {
    NEW: "subscriber",
    QUALIFYING: "lead",
    QUALIFIED: "marketingqualifiedlead",
    PITCHING: "salesqualifiedlead",
    NEGOTIATING: "opportunity",
    CONVERTED: "customer",
    LOST: "other",
    ESCALATED: "salesqualifiedlead",
  };
  return map[stage] ?? "lead";
}

export async function syncLead(leadId: string): Promise<{ provider: CRMProvider; success: boolean; error?: string }> {
  const provider = getProvider();
  if (provider === "none") {
    return { provider: "none", success: true };
  }

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { state: true },
  });

  if (!lead) return { provider, success: false, error: "Lead not found" };

  const contact: CRMContact = {
    email: lead.email,
    name: lead.name,
    phone: lead.phone ?? undefined,
    stage: lead.state?.stage ?? "NEW",
    score: lead.state?.qualificationScore ?? 0,
    source: lead.source,
    properties: {
      qualification_score: String(lead.state?.qualificationScore ?? 0),
      recommended_product: lead.state?.recommendedProduct ?? "",
    },
  };

  if (provider === "hubspot") {
    const result = await syncToHubSpot(contact);
    return { provider, ...result };
  }

  return { provider, success: false, error: "Provider not implemented" };
}

export function getCRMStatus(): { provider: CRMProvider; configured: boolean } {
  const provider = getProvider();
  return { provider, configured: provider !== "none" };
}
