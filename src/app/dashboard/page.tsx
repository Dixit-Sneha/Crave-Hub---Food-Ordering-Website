import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { ActiveCartBanner } from "@/components/ActiveCartBanner";
import { Star, Clock, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const [activeOrdersCount, totalOrdersCount, userRecord, topRestaurants] = userId
    ? await Promise.all([
        db.order.count({
          where: {
            userId,
            status: { in: ["PENDING", "PREPARING", "OUT_FOR_DELIVERY"] },
          },
        }),
        db.order.count({ where: { userId } }),
        db.user.findUnique({
          where: { id: userId },
          select: { defaultAddress: true },
        }),
        db.restaurant.findMany({
          take: 4,
          orderBy: { rating: "desc" },
          include: { _count: { select: { menuItems: true } } },
        }),
      ])
    : [0, 0, null, []];

  const savedAddressesCount = userRecord?.defaultAddress ? 1 : 0;

  return (
    <div>
      <div className="dashboard-header" style={{ flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.35rem" }}>
            Welcome back, {session?.user?.name || "User"}!
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>
            Resume your cart, track deliveries, or discover your next meal.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/dashboard/orders" className="btn btn-secondary">
            Order History
          </Link>
          <Link href="/restaurants" className="btn btn-primary">
            Browse Restaurants <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Show cart items waiting for checkout right on dashboard overview */}
      <ActiveCartBanner showWhenEmpty={true} />

      <div className="grid-responsive" style={{ marginBottom: "2.5rem" }}>
        <Link
          href="/dashboard/orders"
          className="glass-card"
          style={{
            padding: "1.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <h3 style={{ fontSize: "2.75rem", color: "var(--color-primary)", lineHeight: 1 }}>
            {activeOrdersCount}
          </h3>
          <p style={{ color: "var(--color-text-muted)", fontWeight: 600, marginTop: "0.5rem" }}>
            Active Orders
          </p>
        </Link>
        <Link
          href="/dashboard/orders"
          className="glass-card"
          style={{
            padding: "1.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <h3 style={{ fontSize: "2.75rem", color: "var(--color-primary)", lineHeight: 1 }}>
            {totalOrdersCount}
          </h3>
          <p style={{ color: "var(--color-text-muted)", fontWeight: 600, marginTop: "0.5rem" }}>
            Total Orders
          </p>
        </Link>
        <Link
          href="/dashboard/addresses"
          className="glass-card"
          style={{
            padding: "1.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <h3 style={{ fontSize: "2.75rem", color: "var(--color-primary)", lineHeight: 1 }}>
            {savedAddressesCount}
          </h3>
          <p style={{ color: "var(--color-text-muted)", fontWeight: 600, marginTop: "0.5rem" }}>
            Saved Addresses
          </p>
        </Link>
      </div>

      {topRestaurants.length > 0 && (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.25rem",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div>
              <h2 style={{ fontSize: "1.35rem", marginBottom: "0.2rem" }}>Order Now from Top Kitchens</h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.88rem" }}>
                Pick a restaurant to view full menus and add dishes straight to your cart.
              </p>
            </div>
            <Link
              href="/restaurants"
              style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: "0.9rem" }}
            >
              View All 8 Restaurants &rarr;
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: "1.25rem",
            }}
          >
            {topRestaurants.map((restaurant) => (
              <Link
                key={restaurant.id}
                href={`/restaurants/${restaurant.slug}`}
                className="glass-card"
                style={{ display: "block", textDecoration: "none", color: "inherit", overflow: "hidden" }}
              >
                <div
                  style={{
                    height: "130px",
                    backgroundImage: `url(${restaurant.coverImage})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    position: "relative",
                  }}
                >
                  {restaurant.isPremium && (
                    <span
                      className="badge"
                      style={{
                        position: "absolute",
                        top: "0.65rem",
                        right: "0.65rem",
                        background: "var(--color-primary)",
                        color: "#fff",
                        fontSize: "0.72rem",
                      }}
                    >
                      Featured
                    </span>
                  )}
                </div>
                <div style={{ padding: "1rem" }}>
                  <h3 style={{ fontSize: "1.05rem", marginBottom: "0.35rem" }}>{restaurant.name}</h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      fontSize: "0.82rem",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.2rem",
                        color: "var(--color-accent)",
                        fontWeight: 700,
                      }}
                    >
                      <Star size={14} fill="currentColor" /> {restaurant.rating.toFixed(1)}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                      <Clock size={13} /> {restaurant.deliveryTime}m
                    </span>
                    <span>{restaurant.cuisine}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
