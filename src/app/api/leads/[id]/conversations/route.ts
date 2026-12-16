import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const conversations = await prisma.conversation.findMany({
    where: { leadId: id },
    orderBy: { startedAt: "desc" },
    include: {
      messages: { orderBy: { createdAt: "asc" }, take: 50 },
    },
  });

  return NextResponse.json({ conversations });
}
