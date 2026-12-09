import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  buildVerifiedOrderLines,
  createOrderSchema,
  verifyPaymentSchema,
  verifyRazorpaySignature,
} from "../src/lib/orders";

const MENU = [
  {
    id: "item_1",
    restaurantId: "rest_a",
    price: 14.99,
    available: true,
    name: "Margherita Pizza",
  },
  {
    id: "item_2",
    restaurantId: "rest_a",
    price: 5.99,
    available: true,
    name: "Garlic Bread",
  },
  {
    id: "item_unavailable",
    restaurantId: "rest_a",
    price: 9.99,
    available: false,
    name: "Seasonal Tart",
  },
  {
    id: "item_other_rest",
    restaurantId: "rest_b",
    price: 12.0,
    available: true,
    name: "Tacos",
  },
];

test("buildVerifiedOrderLines computes authoritative DB total and aggregates quantities", () => {
  const result = buildVerifiedOrderLines(
    [
      { id: "item_1", quantity: 2 },
      { id: "item_2", quantity: 1 },
      { id: "item_1", quantity: 1 },
    ],
    "rest_a",
    MENU
  );

  assert.equal(result.totalAmount, 50.96);
  assert.deepEqual(result.lines, [
    { menuItemId: "item_1", quantity: 3, unitPrice: 14.99 },
    { menuItemId: "item_2", quantity: 1, unitPrice: 5.99 },
  ]);
});

test("buildVerifiedOrderLines rejects items from another restaurant or unavailable items", () => {
  assert.throws(
    () => buildVerifiedOrderLines([{ id: "item_other_rest", quantity: 1 }], "rest_a", MENU),
    /Invalid or unavailable menu item/
  );
  assert.throws(
    () => buildVerifiedOrderLines([{ id: "item_unavailable", quantity: 1 }], "rest_a", MENU),
    /Invalid or unavailable menu item/
  );
  assert.throws(
    () => buildVerifiedOrderLines([{ id: "unknown", quantity: 1 }], "rest_a", MENU),
    /Invalid or unavailable menu item/
  );
});

test("createOrderSchema enforces positive integer quantities and delivery address", () => {
  assert.throws(() =>
    createOrderSchema.parse({
      restaurantId: "rest_a",
      deliveryAddress: "123 Main St",
      items: [{ id: "item_1", quantity: 0 }],
    })
  );
  assert.throws(() =>
    createOrderSchema.parse({
      restaurantId: "rest_a",
      deliveryAddress: "123 Main St",
      items: [{ id: "item_1", quantity: -3 }],
    })
  );
  assert.throws(() =>
    createOrderSchema.parse({
      restaurantId: "rest_a",
      deliveryAddress: "x",
      items: [{ id: "item_1", quantity: 1 }],
    })
  );
});

test("verifyRazorpaySignature validates HMAC-SHA256 signatures in constant time", () => {
  const secret = "test_razorpay_secret_key";
  const orderId = "order_123";
  const paymentId = "pay_456";
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSig,
      secret,
    }),
    true
  );

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: "tampered_signature_000",
      secret,
    }),
    false
  );

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: "order_other",
      razorpayPaymentId: paymentId,
      razorpaySignature: validSig,
      secret,
    }),
    false
  );
});

test("verifyPaymentSchema requires all Razorpay verification fields", () => {
  assert.throws(() =>
    verifyPaymentSchema.parse({
      order_id: "ord_1",
      razorpay_order_id: "order_1",
    })
  );
});
