"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Minus, Plus, Trash2, Store, ShieldCheck } from "lucide-react";

type OrderCreationResponse = {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  sandbox?: boolean;
};

export default function CheckoutPage() {
  const {
    items,
    totalAmount,
    clearCart,
    updateQuantity,
    removeItem,
    restaurantId,
    restaurantName,
    restaurantSlug,
  } = useCart();
  const { status } = useSession();
  const router = useRouter();

  const [address, setAddress] = useState("");
  const [addressPrefilled, setAddressPrefilled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [showSimulator, setShowSimulator] = useState(false);
  const [orderDetails, setOrderDetails] = useState<OrderCreationResponse | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=%2Fcheckout");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated" || addressPrefilled) return;
    let active = true;
    fetch("/api/user/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { user?: { defaultAddress?: string | null } } | null) => {
        if (!active) return;
        const savedAddress = data?.user?.defaultAddress?.trim();
        if (savedAddress) {
          setAddress((prev) => prev || savedAddress);
        }
        setAddressPrefilled(true);
      })
      .catch(() => {
        if (active) setAddressPrefilled(true);
      });
    return () => {
      active = false;
    };
  }, [status, addressPrefilled]);

  if (status === "loading") {
    return (
      <main>
        <Navbar />
        <div className="container" style={{ padding: "6rem 0", textAlign: "center", minHeight: "60vh" }}>
          Loading...
        </div>
        <Footer />
      </main>
    );
  }

  if (status === "unauthenticated") {
    return (
      <main>
        <Navbar />
        <div className="container" style={{ padding: "6rem 0", textAlign: "center", minHeight: "60vh" }}>
          Redirecting to sign in...
        </div>
        <Footer />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main>
        <Navbar />
        <div className="container" style={{ padding: "6rem 0", textAlign: "center", minHeight: "60vh" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>Your Cart is Empty</h1>
          <button onClick={() => router.push("/restaurants")} className="btn btn-primary">
            Browse Restaurants
          </button>
        </div>
        <Footer />
      </main>
    );
  }

  const handleCheckout = async () => {
    setError("");
    if (!address.trim()) {
      setError("Please enter a delivery address");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
          restaurantId,
          deliveryAddress: address.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setOrderDetails(data as OrderCreationResponse);
        setShowSimulator(true);
      } else {
        setError(data.error || "Failed to create order");
      }
    } catch {
      setError("Network error while creating order");
    } finally {
      setLoading(false);
    }
  };

  const simulatePaymentSuccess = async () => {
    if (!orderDetails) return;
    setVerifying(true);
    setError("");
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: orderDetails.razorpayOrderId,
          razorpay_payment_id: "pay_mock_sandbox",
          razorpay_signature: "sandbox_sig",
          order_id: orderDetails.orderId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to verify payment");
        return;
      }
      clearCart();
      router.push("/dashboard/orders");
    } catch {
      setError("Failed to verify payment");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main>
      <Navbar />
      <div className="container" style={{ padding: "4rem 0", minHeight: "60vh" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "2rem" }}>Checkout</h1>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
          {/* Order Summary */}
          <div className="glass-card" style={{ padding: "2rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
                flexWrap: "wrap",
                marginBottom: "1.5rem",
                borderBottom: "1px solid var(--color-border)",
                paddingBottom: "0.75rem",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.45rem" }}>Order Summary</h3>
                {restaurantName && (
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "0.35rem", marginTop: "0.2rem" }}>
                    <Store size={14} color="var(--color-primary)" /> {restaurantName}
                  </p>
                )}
              </div>
              {restaurantSlug && (
                <Link
                  href={`/restaurants/${restaurantSlug}`}
                  className="btn btn-secondary"
                  style={{ fontSize: "0.82rem", padding: "0.35rem 0.85rem" }}
                >
                  + Add More Items
                </Link>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem" }}>
              {items.map((item) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        backgroundImage: `url(${item.imageUrl || ""})`,
                        backgroundSize: "cover",
                        borderRadius: "4px",
                        backgroundPosition: "center",
                      }}
                    />
                    <div>
                      <h4 style={{ fontWeight: 600 }}>{item.name}</h4>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          style={{ padding: "0.2rem", border: "1px solid var(--color-border)", borderRadius: "4px", background: "white", cursor: "pointer" }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ fontSize: "0.875rem", minWidth: "1.5rem", textAlign: "center" }}>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          style={{ padding: "0.2rem", border: "1px solid var(--color-border)", borderRadius: "4px", background: "white", cursor: "pointer" }}
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeItem(item.id)}
                          style={{ padding: "0.2rem", border: "none", background: "transparent", color: "var(--color-error)", cursor: "pointer" }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "1.25rem",
                fontWeight: 700,
                borderTop: "1px solid var(--color-border)",
                paddingTop: "1rem",
              }}
            >
              <span>Total Amount</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="glass-card" style={{ padding: "2rem", height: "fit-content" }}>
            <h3 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>Delivery Details</h3>

            <div className="form-group">
              <label className="form-label" htmlFor="delivery-address">
                Delivery Address
              </label>
              <textarea
                id="delivery-address"
                className="input-glass"
                rows={3}
                placeholder="Enter full address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            {error && <span className="error-text" style={{ marginBottom: "1rem" }}>{error}</span>}

            <button
              onClick={handleCheckout}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "1rem" }}
              disabled={loading}
            >
              {loading ? "Processing..." : `Proceed to Pay ($${totalAmount.toFixed(2)})`}
            </button>

            <p
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.8rem",
                color: "var(--color-text-muted)",
                marginTop: "0.85rem",
              }}
            >
              <ShieldCheck size={15} color="var(--color-secondary)" />
              Prices are verified against restaurant menu records at checkout.
            </p>
          </div>
        </div>
      </div>

      {/* Sandbox Checkout Modal */}
      {showSimulator && orderDetails && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
        >
          <div className="glass-card" style={{ background: "white", padding: "2rem", width: "90%", maxWidth: "400px", textAlign: "center" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", color: "var(--color-primary)" }}>
              Sandbox Checkout
            </h2>
            <p style={{ marginBottom: "2rem", color: "var(--color-text-muted)" }}>
              {orderDetails.sandbox
                ? "Simulated Razorpay checkout for local development."
                : "Order created with Razorpay. Complete payment using Razorpay Checkout SDK."}
            </p>

            {orderDetails.sandbox && (
              <button
                onClick={simulatePaymentSuccess}
                className="btn btn-primary"
                style={{ width: "100%", marginBottom: "1rem" }}
                disabled={verifying}
              >
                {verifying ? "Verifying..." : "Simulate Success"}
              </button>
            )}
            <button onClick={() => setShowSimulator(false)} className="btn btn-secondary" style={{ width: "100%" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
