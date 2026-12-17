"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, ArrowRight, Store } from "lucide-react";

const emptySubscribe = () => () => {};

export function ActiveCartBanner({ showWhenEmpty = false }: { showWhenEmpty?: boolean }) {
  const { items, totalItems, totalAmount, restaurantName, restaurantSlug, openCart } = useCart();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) return null;

  if (totalItems === 0) {
    if (!showWhenEmpty) return null;
    return (
      <div
        className="glass-card"
        style={{
          padding: "1.25rem 1.5rem",
          marginBottom: "1.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "0.2rem" }}>Ready to place a new order?</h3>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
            Your cart is currently empty. Browse restaurants to add fresh dishes.
          </p>
        </div>
        <Link href="/restaurants" className="btn btn-primary">
          Browse Restaurants <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div
      className="glass-card"
      style={{
        padding: "1.5rem",
        marginBottom: "2rem",
        border: "1px solid rgba(255, 87, 34, 0.35)",
        background: "linear-gradient(135deg, rgba(255, 87, 34, 0.08) 0%, #ffffff 70%)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "1rem",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <ShoppingBag size={18} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: "1.05rem" }}>
              In Your Cart ({totalItems} {totalItems === 1 ? "item" : "items"}) - Not Checked Out Yet
            </span>
          </div>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
            {restaurantName ? `From ${restaurantName}` : "Items saved from your browsing session"}
            {" • "}Subtotal: <strong style={{ color: "var(--color-text)" }}>${totalAmount.toFixed(2)}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <button type="button" onClick={openCart} className="btn btn-secondary" style={{ fontSize: "0.875rem" }}>
            Edit Cart
          </button>
          {restaurantSlug && (
            <Link href={`/restaurants/${restaurantSlug}`} className="btn btn-secondary" style={{ fontSize: "0.875rem" }}>
              <Store size={15} /> Add More
            </Link>
          )}
          <Link href="/checkout" className="btn btn-primary" style={{ fontSize: "0.875rem" }}>
            Complete Order <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {items.map((item) => (
          <span
            key={item.id}
            style={{
              fontSize: "0.82rem",
              padding: "0.3rem 0.7rem",
              borderRadius: "999px",
              background: "#fff",
              border: "1px solid var(--color-border)",
              fontWeight: 500,
            }}
          >
            {item.quantity}x {item.name} (${(item.price * item.quantity).toFixed(2)})
          </span>
        ))}
      </div>
    </div>
  );
}
