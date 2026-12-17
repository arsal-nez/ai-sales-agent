import { NextResponse } from "next/server";
import { exportTrainingData, toJSONL, getFineTuningConfig } from "@/lib/fine-tuning/pipeline";

export async function GET() {
  try {
    const examples = await exportTrainingData(60, 4);
    const jsonl = toJSONL(examples);
    const config = getFineTuningConfig();

    return NextResponse.json({
      examples: examples.length,
      minRecommended: config.minExamplesRecommended,
      ready: examples.length >= config.minExamplesRecommended,
      config,
      data: jsonl,
    });
  } catch (error) {
    console.error("Export training data error:", error);
    return NextResponse.json({ error: "Failed to export" }, { status: 500 });
  }
}
