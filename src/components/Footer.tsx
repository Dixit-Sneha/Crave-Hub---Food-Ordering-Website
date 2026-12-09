"use client";

import Link from "next/link";
import { Utensils } from "lucide-react";

export function Footer() {
  return (
    <footer style={{ background: "#111", color: "#fff", padding: "4rem 0 2rem 0", marginTop: "4rem" }}>
      <div
        className="container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "2rem",
          marginBottom: "3rem",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <Utensils size={28} color="var(--color-primary)" />
            <span style={{ fontSize: "1.5rem", fontWeight: 800, fontFamily: "var(--font-heading)" }}>
              Crave Hub
            </span>
          </div>
          <p style={{ color: "#aaa", marginBottom: "1.5rem" }}>
            Food delivery platform connecting customers with neighborhood restaurants, live cart tracking, and verified order checkout.
          </p>
        </div>

        <div>
          <h4 style={{ fontSize: "1.1rem", marginBottom: "1.5rem", fontFamily: "var(--font-heading)" }}>
            Explore
          </h4>
          <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <li>
              <Link href="/restaurants" style={{ color: "#aaa" }}>
                All Restaurants
              </Link>
            </li>
            <li>
              <Link href="/checkout" style={{ color: "#aaa" }}>
                Checkout &amp; Cart
              </Link>
            </li>
            <li>
              <Link href="/dashboard" style={{ color: "#aaa" }}>
                Customer Dashboard
              </Link>
            </li>
            <li>
              <Link href="/dashboard/orders" style={{ color: "#aaa" }}>
                Order History
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: "1.1rem", marginBottom: "1.5rem", fontFamily: "var(--font-heading)" }}>
            Account
          </h4>
          <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <li>
              <Link href="/login" style={{ color: "#aaa" }}>
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" style={{ color: "#aaa" }}>
                Create Account
              </Link>
            </li>
            <li>
              <Link href="/dashboard/profile" style={{ color: "#aaa" }}>
                Profile Settings
              </Link>
            </li>
            <li>
              <Link href="/dashboard/addresses" style={{ color: "#aaa" }}>
                Saved Address
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="container"
        style={{
          borderTop: "1px solid #333",
          paddingTop: "2rem",
          textAlign: "center",
          color: "#aaa",
          fontSize: "0.875rem",
        }}
      >
        &copy; {new Date().getFullYear()} Crave Hub. Built with Next.js, Prisma, and TypeScript.
      </div>
    </footer>
  );
}
