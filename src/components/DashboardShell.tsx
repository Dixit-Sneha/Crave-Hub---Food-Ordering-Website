"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  Utensils,
  LayoutDashboard,
  ShoppingBag,
  MapPin,
  User,
  Store,
  ShoppingCart,
  Search,
  Menu,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import SignOutButton from "@/app/dashboard/SignOutButton";

const emptySubscribe = () => () => {};

export function DashboardShell({
  userName,
  children,
}: {
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/restaurants", label: "Browse Restaurants", icon: Store, exact: false },
    { href: "/dashboard/orders", label: "Orders & Tracking", icon: ShoppingBag, exact: false },
    { href: "/dashboard/addresses", label: "Addresses", icon: MapPin, exact: false },
    { href: "/dashboard/profile", label: "Profile", icon: User, exact: false },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/restaurants?q=${encodeURIComponent(trimmed)}` : "/restaurants");
  };

  return (
    <div className="dashboard-layout">
      {mobileOpen && (
        <div
          className="dashboard-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`dashboard-sidebar ${mobileOpen ? "open" : ""}`}>
        <div
          style={{
            padding: "0 1.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <Utensils size={28} color="var(--color-primary)" />
            <span style={{ fontSize: "1.25rem", fontWeight: 800, fontFamily: "var(--font-heading)" }}>
              CraveHub
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="dashboard-mobile-close"
          >
            <X size={20} />
          </button>
        </div>

        <ul className="sidebar-nav">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`sidebar-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={20} /> {item.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCart();
              }}
              className="sidebar-link"
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "inherit",
                fontFamily: "inherit",
                justifyContent: "space-between",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <ShoppingCart size={20} /> My Cart
              </span>
              {mounted && totalItems > 0 && (
                <span
                  style={{
                    background: "var(--color-primary)",
                    color: "#fff",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "0.1rem 0.55rem",
                    borderRadius: "999px",
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </li>
        </ul>

        <div style={{ marginTop: "auto", padding: "1.5rem 1.75rem 0 1.75rem" }}>
          <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
            Signed in as <strong style={{ color: "var(--color-text)" }}>{userName}</strong>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <div className="dashboard-main-column">
        <header className="dashboard-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flex: "1 1 220px", minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="dashboard-mobile-trigger"
              style={{ flexShrink: 0 }}
            >
              <Menu size={22} />
            </button>
            <form onSubmit={handleSearch} className="dashboard-search-form">
              <Search size={16} color="var(--color-text-muted)" style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search restaurants or cuisines..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search restaurants or cuisines"
              />
            </form>
          </div>

          <div className="dashboard-topbar-actions" style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              onClick={openCart}
              className="btn btn-secondary"
              style={{ position: "relative", padding: "0.45rem 0.85rem", fontSize: "0.85rem", whiteSpace: "nowrap" }}
            >
              <ShoppingCart size={16} />
              <span>Cart{mounted && totalItems > 0 ? ` (${totalItems})` : ""}</span>
            </button>
            <Link
              href="/restaurants"
              className="btn btn-primary"
              style={{ padding: "0.45rem 0.9rem", fontSize: "0.85rem", whiteSpace: "nowrap" }}
            >
              Order Food
            </Link>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
