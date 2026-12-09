import Razorpay from "razorpay";
import crypto from "node:crypto";

export type RazorpayOrderResult = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  sandbox: boolean;
};

export function isSandboxPaymentMode(): boolean {
  const hasLiveKeys = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );
  if (hasLiveKeys) return false;
  if (process.env.NODE_ENV === "production" && process.env.RAZORPAY_SANDBOX_MODE !== "true") {
    throw new Error("Razorpay credentials must be configured in production.");
  }
  return true;
}

export const createRazorpayOrder = async (
  amountInSubunits: number,
  currency = "USD"
): Promise<RazorpayOrderResult> => {
  const roundedAmount = Math.round(amountInSubunits);
  if (!Number.isFinite(roundedAmount) || roundedAmount <= 0) {
    throw new Error("Order amount must be positive.");
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (keyId && keySecret) {
    const client = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await client.orders.create({
      amount: roundedAmount,
      currency,
      receipt: `rcpt_${crypto.randomUUID().slice(0, 12)}`,
    });
    return {
      id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
      status: order.status,
      sandbox: false,
    };
  }

  if (process.env.NODE_ENV === "production" && process.env.RAZORPAY_SANDBOX_MODE !== "true") {
    throw new Error("Razorpay credentials must be configured in production.");
  }

  return {
    id: `order_mock_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`,
    amount: roundedAmount,
    currency,
    status: "created",
    sandbox: true,
  };
};
