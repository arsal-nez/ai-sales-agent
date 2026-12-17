import { NextResponse } from "next/server";
import { runOfflineEvaluation } from "@/lib/evaluation/eval-framework";

export async function GET() {
  try {
    const results = await runOfflineEvaluation();
    return NextResponse.json(results);
  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json({ error: "Evaluation failed" }, { status: 500 });
  }
}
