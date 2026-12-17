import { NextResponse } from "next/server";
import { getVariantStats, getVariants } from "@/lib/ab-testing";

export async function GET() {
  try {
    const stats = await getVariantStats();
    const variants = getVariants();
    return NextResponse.json({ variants, stats });
  } catch (error) {
    console.error("A/B stats error:", error);
    return NextResponse.json({ error: "Failed to get stats" }, { status: 500 });
  }
}
