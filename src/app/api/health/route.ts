import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const checks: Record<string, string> = { status: "healthy", timestamp: new Date().toISOString() };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = "connected";
  } catch {
    checks.database = "disconnected";
    checks.status = "degraded";
  }

  checks.openai = process.env.OPENAI_API_KEY ? "configured" : "missing";
  checks.redis = process.env.UPSTASH_REDIS_REST_URL ? "configured" : "not configured";
  checks.razorpay = process.env.RAZORPAY_KEY_ID ? "configured" : "not configured";
  checks.sentry = process.env.SENTRY_DSN ? "configured" : "not configured";
  checks.analytics = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ? "configured" : "not configured";

  return NextResponse.json(checks, { status: checks.status === "healthy" ? 200 : 503 });
}
