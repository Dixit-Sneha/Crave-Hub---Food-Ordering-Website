import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const [activeOrdersCount, totalOrdersCount, userRecord] = userId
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
      ])
    : [0, 0, null];

  const savedAddressesCount = userRecord?.defaultAddress ? 1 : 0;

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
            Welcome back, {session?.user?.name || "User"}!
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>
            Here&apos;s what&apos;s happening with your account.
          </p>
        </div>
      </div>

      <div className="grid-responsive" style={{ marginBottom: "2rem" }}>
        <div
          className="glass-card"
          style={{ padding: "2rem", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}
        >
          <h3 style={{ fontSize: "3rem", color: "var(--color-primary)", lineHeight: 1 }}>{activeOrdersCount}</h3>
          <p style={{ color: "var(--color-text-muted)", fontWeight: 600 }}>Active Orders</p>
        </div>
        <div
          className="glass-card"
          style={{ padding: "2rem", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}
        >
          <h3 style={{ fontSize: "3rem", color: "var(--color-primary)", lineHeight: 1 }}>{totalOrdersCount}</h3>
          <p style={{ color: "var(--color-text-muted)", fontWeight: 600 }}>Total Orders</p>
        </div>
        <div
          className="glass-card"
          style={{ padding: "2rem", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}
        >
          <h3 style={{ fontSize: "3rem", color: "var(--color-primary)", lineHeight: 1 }}>{savedAddressesCount}</h3>
          <p style={{ color: "var(--color-text-muted)", fontWeight: 600 }}>Saved Addresses</p>
        </div>
      </div>
    </div>
  );
}
