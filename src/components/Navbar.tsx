"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import { Utensils, ShoppingCart, User, LogOut, Menu, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function Navbar() {
  const { data: session } = useSession();
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--color-border)",
        padding: "1rem 0",
      }}
    >
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Utensils size={28} color="var(--color-primary)" />
          <span style={{ fontSize: "1.25rem", fontWeight: 800, fontFamily: "var(--font-heading)" }}>CraveHub</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: "none", alignItems: "center", gap: "1.5rem" }} className="md-flex">
          <Link href="/restaurants" style={{ fontWeight: 600 }}>
            Restaurants
          </Link>

          <button
            type="button"
            onClick={openCart}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: "0.25rem",
              color: "inherit",
            }}
            aria-label="Open Cart"
          >
            <ShoppingCart size={23} />
            {mounted && totalItems > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -6,
                  right: -8,
                  background: "var(--color-primary)",
                  color: "white",
                  fontSize: "0.7rem",
                  fontWeight: "bold",
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {totalItems}
              </span>
            )}
          </button>

          {session ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
              <Link href="/dashboard" className="btn btn-secondary" style={{ padding: "0.4rem 1rem" }}>
                <User size={18} /> Dashboard
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn"
                aria-label="Sign out"
                style={{ padding: "0.4rem 0.85rem", background: "transparent", border: "1px solid var(--color-border)" }}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Link href="/login" style={{ fontWeight: 600 }}>
                Login
              </Link>
              <Link href="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md-hidden" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            type="button"
            onClick={openCart}
            aria-label="Open Cart"
            style={{ position: "relative", background: "none", border: "none", cursor: "pointer", padding: "0.2rem" }}
          >
            <ShoppingCart size={24} />
            {mounted && totalItems > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -6,
                  right: -8,
                  background: "var(--color-primary)",
                  color: "white",
                  fontSize: "0.68rem",
                  fontWeight: "bold",
                  width: 17,
                  height: 17,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {totalItems}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: "white",
            padding: "1rem",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            boxShadow: "var(--shadow-md)",
          }}
          className="md-hidden"
        >
          <Link href="/restaurants" onClick={() => setMobileMenuOpen(false)}>
            Restaurants
          </Link>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openCart();
            }}
            style={{
              textAlign: "left",
              background: "none",
              border: "none",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
              padding: 0,
              color: "inherit",
            }}
          >
            Cart ({mounted ? totalItems : 0})
          </button>
          <hr style={{ border: "none", borderTop: "1px solid var(--color-border)" }} />
          {session ? (
            <>
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                style={{ textAlign: "left", background: "none", border: "none", color: "var(--color-error)", fontWeight: 600, fontSize: "1rem", cursor: "pointer", padding: 0 }}
              >
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-secondary" style={{ flex: 1, textAlign: "center" }}>
                Login
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary" style={{ flex: 1, textAlign: "center" }}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
      <style>{`
        @media (min-width: 768px) {
          .md-flex { display: flex !important; }
          .md-hidden { display: none !important; }
        }
      `}</style>
    </nav>
  );
}
