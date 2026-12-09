import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildVerifiedOrderLines, createOrderSchema } from "@/lib/orders";
import { createRazorpayOrder } from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await req.json();
    const { items, restaurantId, deliveryAddress } = createOrderSchema.parse(rawBody);

    const restaurant = await db.restaurant.findUnique({
      where: { id: restaurantId },
      select: { id: true },
    });
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const itemIds = [...new Set(items.map((item) => item.id))];
    const dbMenuItems = await db.menuItem.findMany({
      where: {
        id: { in: itemIds },
        restaurantId,
      },
      select: {
        id: true,
        restaurantId: true,
        price: true,
        available: true,
        name: true,
      },
    });

    const { lines, totalAmount } = buildVerifiedOrderLines(items, restaurantId, dbMenuItems);
    const rzpOrder = await createRazorpayOrder(Math.round(totalAmount * 100), "USD");

    const order = await db.order.create({
      data: {
        userId: session.user.id,
        restaurantId,
        totalAmount,
        status: "PENDING",
        paymentStatus: "PENDING",
        razorpayOrderId: rzpOrder.id,
        deliveryAddress,
        orderItems: {
          create: lines.map((line) => ({
            menuItemId: line.menuItemId,
            quantity: line.quantity,
            price: line.unitPrice,
          })),
        },
      },
    });

    return NextResponse.json({
      orderId: order.id,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      sandbox: rzpOrder.sandbox,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid order request", details: error.issues },
        { status: 400 }
      );
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
    }
    if (error instanceof Error && error.message.startsWith("Invalid")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
