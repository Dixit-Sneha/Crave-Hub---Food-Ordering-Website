"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import { X, ShoppingBag, Minus, Plus, Trash2, ArrowRight, Store } from "lucide-react";

export function CartDrawer() {
  const {
    items,
    restaurantName,
    restaurantSlug,
    totalAmount,
    totalItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const goCheckout = () => {
    closeCart();
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=%2Fcheckout");
      return;
    }
    router.push("/checkout");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 120,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={closeCart}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(17, 24, 39, 0.48)",
          backdropFilter: "blur(3px)",
        }}
      />

      <aside
        style={{
          position: "relative",
          zIndex: 121,
          width: "100%",
          maxWidth: "420px",
          height: "100%",
          background: "#fff",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-8px 0 32px rgba(0, 0, 0, 0.16)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1.25rem 1.5rem",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <ShoppingBag size={20} color="var(--color-primary)" />
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
              Your Cart ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            style={{
              background: "transparent",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              width: "34px",
              height: "34px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
              textAlign: "center",
            }}
          >
            <ShoppingBag size={48} color="var(--color-text-muted)" style={{ marginBottom: "1rem", opacity: 0.6 }} />
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Your cart is empty</h3>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
              Explore top-rated neighborhood kitchens and add dishes to start an order.
            </p>
            <Link
              href="/restaurants"
              onClick={closeCart}
              className="btn btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
            >
              Browse Restaurants <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem 1.5rem" }}>
              {restaurantName && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    padding: "0.75rem 1rem",
                    borderRadius: "10px",
                    background: "rgba(255, 87, 34, 0.08)",
                    marginBottom: "1.25rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 600, fontSize: "0.9rem" }}>
                    <Store size={16} color="var(--color-primary)" />
                    <span>{restaurantName}</span>
                  </div>
                  {restaurantSlug && (
                    <Link
                      href={`/restaurants/${restaurantSlug}`}
                      onClick={closeCart}
                      style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-primary)" }}
                    >
                      + Add More
                    </Link>
                  )}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.75rem",
                      paddingBottom: "1rem",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "8px",
                          backgroundColor: "#f3f4f6",
                          backgroundImage: item.imageUrl ? `url(${item.imageUrl})` : undefined,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{item.name}</div>
                        <div style={{ color: "var(--color-text-muted)", fontSize: "0.825rem" }}>
                          ${item.price.toFixed(2)} each
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "0.35rem" }}>
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            style={{
                              width: "26px",
                              height: "26px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "1px solid var(--color-border)",
                              borderRadius: "6px",
                              background: "#fff",
                              cursor: "pointer",
                            }}
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontSize: "0.875rem", fontWeight: 600, minWidth: "1.4rem", textAlign: "center" }}>
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            style={{
                              width: "26px",
                              height: "26px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "1px solid var(--color-border)",
                              borderRadius: "6px",
                              background: "#fff",
                              cursor: "pointer",
                            }}
                          >
                            <Plus size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeItem(item.id)}
                            style={{
                              marginLeft: "0.25rem",
                              border: "none",
                              background: "transparent",
                              color: "var(--color-error)",
                              cursor: "pointer",
                              padding: "0.2rem",
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: "0.95rem", flexShrink: 0 }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: "1.25rem 1.5rem",
                borderTop: "1px solid var(--color-border)",
                background: "#fafafa",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  marginBottom: "1rem",
                }}
              >
                <span>Subtotal</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>

              <button
                type="button"
                onClick={goCheckout}
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center", padding: "0.75rem 1rem", marginBottom: "0.6rem" }}
              >
                {status === "unauthenticated" ? "Sign in & Checkout" : "Proceed to Checkout"}
                <ArrowRight size={16} />
              </button>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <Link
                  href="/restaurants"
                  onClick={closeCart}
                  className="btn btn-secondary"
                  style={{ flex: 1, justifyContent: "center", fontSize: "0.875rem" }}
                >
                  Browse Menu
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="btn"
                  style={{
                    border: "1px solid var(--color-border)",
                    background: "#fff",
                    color: "var(--color-text-muted)",
                    fontSize: "0.875rem",
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
