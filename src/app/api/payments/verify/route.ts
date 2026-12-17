import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, leadId } = await req.json();

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    return NextResponse.json({ verified: true, testMode: true });
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = createHmac("sha256", secret).update(body).digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ verified: false, error: "Invalid signature" }, { status: 400 });
  }

  if (leadId) {
    await prisma.leadState.update({
      where: { leadId },
      data: { stage: "CONVERTED" },
    }).catch(() => {});

    await prisma.event.create({
      data: {
        leadId,
        type: "PAYMENT_LINK_CREATED",
        payload: { razorpay_order_id, razorpay_payment_id, verified: true },
      },
    }).catch(() => {});
  }

  return NextResponse.json({ verified: true, paymentId: razorpay_payment_id });
}
