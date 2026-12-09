import crypto from "node:crypto";
import { z } from "zod";

export const createOrderSchema = z.object({
  restaurantId: z.string().min(1, "Restaurant ID is required").max(128),
  deliveryAddress: z.string().trim().min(3, "Delivery address is required").max(500),
  items: z
    .array(
      z.object({
        id: z.string().min(1).max(128),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Order must contain at least one item")
    .max(50),
});

export const verifyPaymentSchema = z.object({
  order_id: z.string().min(1).max(128),
  razorpay_order_id: z.string().min(1).max(128),
  razorpay_payment_id: z.string().min(1).max(128),
  razorpay_signature: z.string().min(1).max(256),
});

export type AuthoritativeMenuItem = {
  id: string;
  restaurantId: string;
  price: number;
  available: boolean;
  name: string;
};

export type VerifiedOrderLine = {
  menuItemId: string;
  quantity: number;
  unitPrice: number;
};

/**
 * Compute authoritative order lines and total from database menu items so
 * client-supplied prices can never tamper with order amounts.
 */
export function buildVerifiedOrderLines(
  requestedItems: Array<{ id: string; quantity: number }>,
  restaurantId: string,
  dbMenuItems: AuthoritativeMenuItem[]
): { lines: VerifiedOrderLine[]; totalAmount: number } {
  const byId = new Map(dbMenuItems.map((m) => [m.id, m]));
  const aggregatedQty = new Map<string, number>();

  for (const item of requestedItems) {
    aggregatedQty.set(item.id, (aggregatedQty.get(item.id) ?? 0) + item.quantity);
  }

  const lines: VerifiedOrderLine[] = [];
  let totalCents = 0;

  for (const [menuItemId, quantity] of aggregatedQty.entries()) {
    const dbItem = byId.get(menuItemId);
    if (!dbItem || dbItem.restaurantId !== restaurantId || !dbItem.available) {
      throw new Error(`Invalid or unavailable menu item: ${menuItemId}`);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new Error(`Invalid quantity for item: ${dbItem.name}`);
    }
    const unitCents = Math.round(dbItem.price * 100);
    totalCents += unitCents * quantity;
    lines.push({
      menuItemId,
      quantity,
      unitPrice: dbItem.price,
    });
  }

  return {
    lines,
    totalAmount: Math.round(totalCents) / 100,
  };
}

/**
 * Constant-time Razorpay HMAC-SHA256 signature verification.
 */
export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secret: string;
}): boolean {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, secret } = params;
  if (!secret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(razorpaySignature, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
