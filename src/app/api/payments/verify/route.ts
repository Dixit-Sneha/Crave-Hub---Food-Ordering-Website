import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { verifyPaymentSchema, verifyRazorpaySignature } from "@/lib/orders";
import { isSandboxPaymentMode } from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } =
      verifyPaymentSchema.parse(rawBody);

    const existingOrder = await db.order.findUnique({
      where: { id: order_id },
      select: {
        id: true,
        userId: true,
        razorpayOrderId: true,
        paymentStatus: true,
      },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (existingOrder.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existingOrder.razorpayOrderId !== razorpay_order_id) {
      return NextResponse.json({ error: "Razorpay order mismatch" }, { status: 400 });
    }

    if (existingOrder.paymentStatus === "PAID") {
      return NextResponse.json({ success: true, alreadyVerified: true });
    }

    const sandboxMode = isSandboxPaymentMode();
    if (!sandboxMode) {
      const secret = process.env.RAZORPAY_KEY_SECRET ?? "";
      const isValidSignature = verifyRazorpaySignature({
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        secret,
      });
      if (!isValidSignature) {
        return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
      }
    } else if (!razorpay_order_id.startsWith("order_mock_")) {
      return NextResponse.json({ error: "Invalid sandbox order reference" }, { status: 400 });
    }

    await db.order.update({
      where: { id: existingOrder.id },
      data: {
        status: "PREPARING",
        paymentStatus: "PAID",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid payment verification payload", details: error.issues },
        { status: 400 }
      );
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
    }
    console.error("Payment verify error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
