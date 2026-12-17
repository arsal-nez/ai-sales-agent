export type Channel = "WEB_CHAT" | "WHATSAPP" | "SMS" | "EMAIL";

export interface OutboundMessage {
  leadId: string;
  channel: Channel;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface DeliveryResult {
  success: boolean;
  messageId: string;
  channel: Channel;
  provider: string;
  simulated: boolean;
  error?: string;
}

async function sendWhatsApp(msg: OutboundMessage): Promise<DeliveryResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!sid || !token || !from) {
    return {
      success: true,
      messageId: `sim_wa_${Date.now()}`,
      channel: "WHATSAPP",
      provider: "simulated",
      simulated: true,
    };
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
  const phone = (msg.metadata?.phone as string) ?? "";
  const body = new URLSearchParams({
    From: `whatsapp:${from}`,
    To: `whatsapp:${phone}`,
    Body: msg.content,
  });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    return {
      success: false,
      messageId: "",
      channel: "WHATSAPP",
      provider: "twilio",
      simulated: false,
      error: `Twilio error: ${response.status}`,
    };
  }

  const data = await response.json();
  return {
    success: true,
    messageId: data.sid,
    channel: "WHATSAPP",
    provider: "twilio",
    simulated: false,
  };
}

async function sendSMS(msg: OutboundMessage): Promise<DeliveryResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!sid || !token || !from) {
    return {
      success: true,
      messageId: `sim_sms_${Date.now()}`,
      channel: "SMS",
      provider: "simulated",
      simulated: true,
    };
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
  const phone = (msg.metadata?.phone as string) ?? "";
  const body = new URLSearchParams({ From: from, To: phone, Body: msg.content });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    return { success: false, messageId: "", channel: "SMS", provider: "twilio", simulated: false, error: `Twilio: ${response.status}` };
  }

  const data = await response.json();
  return { success: true, messageId: data.sid, channel: "SMS", provider: "twilio", simulated: false };
}

async function sendEmail(msg: OutboundMessage): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";

  if (!apiKey) {
    return { success: true, messageId: `sim_email_${Date.now()}`, channel: "EMAIL", provider: "simulated", simulated: true };
  }

  const toEmail = (msg.metadata?.email as string) ?? "";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: fromEmail,
      to: toEmail,
      subject: "SkillSprint Academy — Following up on your interest",
      text: msg.content,
    }),
  });

  if (!response.ok) {
    return { success: false, messageId: "", channel: "EMAIL", provider: "resend", simulated: false, error: `Resend: ${response.status}` };
  }

  const data = await response.json();
  return { success: true, messageId: data.id, channel: "EMAIL", provider: "resend", simulated: false };
}

export async function sendMessage(msg: OutboundMessage): Promise<DeliveryResult> {
  switch (msg.channel) {
    case "WHATSAPP": return sendWhatsApp(msg);
    case "SMS": return sendSMS(msg);
    case "EMAIL": return sendEmail(msg);
    case "WEB_CHAT":
      return { success: true, messageId: `web_${Date.now()}`, channel: "WEB_CHAT", provider: "internal", simulated: false };
    default:
      return { success: false, messageId: "", channel: msg.channel, provider: "none", simulated: false, error: "Unknown channel" };
  }
}

export function getAvailableChannels(): Array<{ channel: Channel; configured: boolean }> {
  return [
    { channel: "WEB_CHAT", configured: true },
    { channel: "WHATSAPP", configured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_WHATSAPP_FROM) },
    { channel: "SMS", configured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_PHONE_NUMBER) },
    { channel: "EMAIL", configured: !!process.env.RESEND_API_KEY },
  ];
}
