import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Package, Store, MapPin, ArrowRight } from "lucide-react";
import { ActiveCartBanner } from "@/components/ActiveCartBanner";
import { ReorderButton } from "@/components/ReorderButton";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) return null;

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    include: {
      restaurant: true,
      orderItems: { include: { menuItem: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const getProgress = (status: string) => {
    switch (status) {
      case "PENDING":
        return 25;
      case "PREPARING":
        return 50;
      case "OUT_FOR_DELIVERY":
        return 75;
      case "DELIVERED":
        return 100;
      default:
        return 0;
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.75rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.25rem" }}>Orders &amp; Cart</h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem" }}>
            Track active deliveries, resume items waiting in your cart, or reorder favorites.
          </p>
        </div>
        <Link href="/restaurants" className="btn btn-primary">
          <Store size={16} /> Order Something New
        </Link>
      </div>

      {/* Always show waiting cart items so users never lose items after signing in */}
      <ActiveCartBanner />

      {orders.length === 0 ? (
        <div className="glass-card" style={{ padding: "3.5rem 2rem", textAlign: "center" }}>
          <Package size={48} color="var(--color-text-muted)" style={{ margin: "0 auto 1rem auto" }} />
          <h3 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>No placed orders yet</h3>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
            Once you complete checkout, your live kitchen status and past orders appear here.
          </p>
          <Link href="/restaurants" className="btn btn-primary">
            Browse Restaurants <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
          {orders.map((order) => {
            const reorderItems = order.orderItems.map((oi) => ({
              id: oi.menuItem.id,
              name: oi.menuItem.name,
              price: oi.menuItem.price,
              quantity: oi.quantity,
              imageUrl: oi.menuItem.imageUrl,
            }));

            return (
              <div key={order.id} className="glass-card" style={{ padding: "1.75rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "1rem",
                    flexWrap: "wrap",
                    marginBottom: "1.25rem",
                    borderBottom: "1px solid var(--color-border)",
                    paddingBottom: "1.25rem",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap", marginBottom: "0.25rem" }}>
                      <Link
                        href={`/restaurants/${order.restaurant.slug}`}
                        style={{ fontSize: "1.25rem", fontWeight: 700, textDecoration: "none", color: "inherit" }}
                      >
                        {order.restaurant.name}
                      </Link>
                      <span className={`badge ${order.paymentStatus === "PAID" ? "badge-success" : "badge-warning"}`}>
                        {order.paymentStatus === "PAID" ? "Paid" : "Payment Pending"}
                      </span>
                    </div>
                    <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
                      Order #{order.id.slice(-8)} • {new Date(order.createdAt).toLocaleString()}
                    </p>
                    <p
                      style={{
                        color: "var(--color-text-muted)",
                        fontSize: "0.85rem",
                        marginTop: "0.35rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <MapPin size={14} /> {order.deliveryAddress}
                    </p>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                      ${order.totalAmount.toFixed(2)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", justifyContent: "flex-end" }}>
                      <span className={`badge ${order.status === "DELIVERED" ? "badge-success" : "badge-warning"}`}>
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <ReorderButton
                        restaurantId={order.restaurantId}
                        restaurantName={order.restaurant.name}
                        restaurantSlug={order.restaurant.slug}
                        items={reorderItems}
                      />
                    </div>
                  </div>
                </div>

                {order.orderItems.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                      marginBottom: "1.25rem",
                    }}
                  >
                    {order.orderItems.map((oi) => (
                      <span
                        key={oi.id}
                        style={{
                          fontSize: "0.85rem",
                          padding: "0.35rem 0.75rem",
                          borderRadius: "999px",
                          background: "var(--color-bg)",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        {oi.quantity}x {oi.menuItem.name} (${(oi.price * oi.quantity).toFixed(2)})
                      </span>
                    ))}
                  </div>
                )}

                {/* Live Tracking Visualization */}
                <div className="tracking-container">
                  <div className="tracking-line" />
                  <div className="tracking-progress" style={{ width: `${getProgress(order.status)}%` }} />

                  <div className="tracking-step">
                    <div
                      className={`tracking-dot ${getProgress(order.status) >= 25 ? "completed" : getProgress(order.status) === 0 ? "" : "active"}`}
                    />
                    <span className="tracking-label">Placed</span>
                  </div>
                  <div className="tracking-step">
                    <div
                      className={`tracking-dot ${getProgress(order.status) >= 50 ? "completed" : getProgress(order.status) === 25 ? "active" : ""}`}
                    />
                    <span className="tracking-label">Preparing</span>
                  </div>
                  <div className="tracking-step">
                    <div
                      className={`tracking-dot ${getProgress(order.status) >= 75 ? "completed" : getProgress(order.status) === 50 ? "active" : ""}`}
                    />
                    <span className="tracking-label">On the Way</span>
                  </div>
                  <div className="tracking-step">
                    <div className={`tracking-dot ${getProgress(order.status) >= 100 ? "completed" : ""}`} />
                    <span className="tracking-label">Delivered</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
