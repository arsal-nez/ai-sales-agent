import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
    const stage = searchParams.get("stage");

    const where = stage
      ? { state: { stage: stage as never } }
      : {};

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        include: {
          state: true,
          _count: { select: { conversations: true, followUps: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.lead.count({ where }),
    ]);

    return NextResponse.json({
      leads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Leads API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
