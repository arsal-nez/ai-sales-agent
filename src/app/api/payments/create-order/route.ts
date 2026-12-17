import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { amount, product, tier, leadId } = await req.json();

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json({
      orderId: `test_order_${Date.now()}`,
      amount: amount * 100,
      currency: "INR",
      testMode: true,
      message: "Razorpay not configured — test order created",
      product,
      tier,
      leadId,
    });
  }

  const Razorpay = (await import("razorpay")).default;
  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

  const order = await razorpay.orders.create({
    amount: amount * 100,
    currency: "INR",
    receipt: `receipt_${leadId}_${Date.now()}`,
    notes: { product, tier, leadId },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId,
  });
}
