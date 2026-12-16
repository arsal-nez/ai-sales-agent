import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        state: true,
        conversations: {
          include: {
            messages: { orderBy: { createdAt: "asc" } },
            _count: { select: { messages: true } },
          },
          orderBy: { startedAt: "desc" },
        },
        followUps: { orderBy: { scheduledFor: "desc" } },
        events: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json(lead);
  } catch (error) {
    console.error("Lead detail error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
