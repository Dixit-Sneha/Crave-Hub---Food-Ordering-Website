"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Plus, Minus, Search, ShoppingBag, ArrowRight, Leaf } from "lucide-react";

export type MenuItemRecord = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  isVeg: boolean;
  available: boolean;
};

const emptySubscribe = () => () => {};

export function RestaurantMenuBrowser({
  items,
  restaurantId,
  restaurantName,
  restaurantSlug,
}: {
  items: MenuItemRecord[];
  restaurantId: string;
  restaurantName: string;
  restaurantSlug: string;
}) {
  const {
    items: cartItems,
    restaurantId: cartRestaurantId,
    restaurantName: cartRestaurantName,
    addItem,
    updateQuantity,
    totalItems,
    totalAmount,
    openCart,
  } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingSwitchItem, setPendingSwitchItem] = useState<MenuItemRecord | null>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.category)));
    return ["All", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedCategory, vegOnly, searchTerm]);

  const grouped = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, MenuItemRecord[]>);
  }, [filteredItems]);

  const qtyById = useMemo(() => {
    if (!mounted) return new Map<string, number>();
    return new Map(cartItems.map((ci) => [ci.id, ci.quantity]));
  }, [cartItems, mounted]);

  const handleAdd = (item: MenuItemRecord) => {
    const result = addItem(
      {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        imageUrl: item.imageUrl,
      },
      restaurantId,
      { restaurantName, restaurantSlug }
    );
    if (result === "conflict") {
      setPendingSwitchItem(item);
    }
  };

  const confirmReplaceCart = () => {
    if (!pendingSwitchItem) return;
    addItem(
      {
        id: pendingSwitchItem.id,
        name: pendingSwitchItem.name,
        price: pendingSwitchItem.price,
        quantity: 1,
        imageUrl: pendingSwitchItem.imageUrl,
      },
      restaurantId,
      { restaurantName, restaurantSlug },
      true
    );
    setPendingSwitchItem(null);
  };

  return (
    <div style={{ paddingBottom: mounted && totalItems > 0 ? "5.5rem" : "0" }}>
      {/* Interactive Filter Toolbar */}
      <div
        className="glass-card"
        style={{
          padding: "1.25rem",
          marginBottom: "2.25rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              flex: "1 1 260px",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "#fff",
              border: "1px solid var(--color-border)",
              borderRadius: "999px",
              padding: "0.5rem 1rem",
            }}
          >
            <Search size={17} color="var(--color-text-muted)" />
            <input
              type="text"
              placeholder="Search dishes in this menu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search menu dishes"
              style={{ border: "none", outline: "none", width: "100%", fontSize: "0.92rem", background: "transparent" }}
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly((prev) => !prev)}
            className="btn"
            style={{
              padding: "0.45rem 1rem",
              border: vegOnly ? "1px solid var(--color-secondary)" : "1px solid var(--color-border)",
              background: vegOnly ? "rgba(76, 175, 80, 0.12)" : "#fff",
              color: vegOnly ? "#2e7d32" : "var(--color-text)",
              fontSize: "0.875rem",
            }}
          >
            <Leaf size={15} /> Veg Only
          </button>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`badge ${selectedCategory === cat ? "badge-success" : "btn-secondary"}`}
              style={{
                padding: "0.4rem 0.9rem",
                fontSize: "0.85rem",
                cursor: "pointer",
                border: selectedCategory === cat ? "1px solid transparent" : "1px solid var(--color-border)",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Sections */}
      {Object.keys(grouped).length === 0 ? (
        <div className="glass-card" style={{ padding: "3rem", textAlign: "center" }}>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "1rem" }}>
            No dishes match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setVegOnly(false);
              setSearchTerm("");
            }}
            className="btn btn-secondary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: "2rem", flexDirection: "column" }}>
          {Object.keys(grouped).map((category) => (
            <div key={category} style={{ marginBottom: "1.5rem" }}>
              <h3
                style={{
                  fontSize: "1.6rem",
                  marginBottom: "1.25rem",
                  paddingBottom: "0.5rem",
                  borderBottom: "2px solid var(--color-border)",
                }}
              >
                {category}
              </h3>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
                {grouped[category].map((item) => {
                  const qty = qtyById.get(item.id) ?? 0;
                  return (
                    <div key={item.id} className="glass-card" style={{ display: "flex", padding: "1rem", gap: "1rem" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                          <div
                            style={{
                              width: 12,
                              height: 12,
                              border: `1px solid ${item.isVeg ? "green" : "red"}`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <div
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                background: item.isVeg ? "green" : "red",
                              }}
                            />
                          </div>
                          <h4 style={{ fontSize: "1.1rem" }}>{item.name}</h4>
                        </div>
                        <p
                          style={{
                            fontSize: "0.875rem",
                            color: "var(--color-text-muted)",
                            marginBottom: "0.9rem",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {item.description}
                        </p>
                        <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>${item.price.toFixed(2)}</div>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
                        <div
                          style={{
                            width: "100px",
                            height: "100px",
                            borderRadius: "8px",
                            backgroundImage: `url(${item.imageUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }}
                        />
                        {!item.available ? (
                          <span style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginTop: "0.35rem" }}>
                            Unavailable
                          </span>
                        ) : qty > 0 ? (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.45rem",
                              background: "var(--color-primary)",
                              color: "#fff",
                              borderRadius: "999px",
                              padding: "0.2rem 0.55rem",
                              marginTop: "-14px",
                              boxShadow: "var(--shadow-sm)",
                            }}
                          >
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => updateQuantity(item.id, qty - 1)}
                              style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", display: "flex" }}
                            >
                              <Minus size={14} />
                            </button>
                            <span style={{ fontWeight: 700, fontSize: "0.88rem", minWidth: "1rem", textAlign: "center" }}>
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => updateQuantity(item.id, qty + 1)}
                              style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", display: "flex" }}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAdd(item)}
                            className="btn"
                            style={{
                              padding: "0.25rem 0.95rem",
                              background: "#fff",
                              color: "var(--color-primary)",
                              border: "1px solid var(--color-primary)",
                              marginTop: "-14px",
                            }}
                          >
                            ADD <Plus size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Switch Restaurant Confirmation Modal */}
      {pendingSwitchItem && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(17, 24, 39, 0.52)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 130,
            padding: "1rem",
          }}
        >
          <div className="glass-card" style={{ background: "#fff", padding: "1.75rem", maxWidth: "420px", width: "100%" }}>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.6rem" }}>Replace items in your cart?</h3>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
              Your cart currently has items from {cartRestaurantName || "another restaurant"}. Replacing it will start a fresh cart from{" "}
              <strong>{restaurantName}</strong> with <strong>{pendingSwitchItem.name}</strong>.
            </p>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                type="button"
                onClick={() => setPendingSwitchItem(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={confirmReplaceCart}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                Replace Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Floating Cart Checkout Bar */}
      {mounted && totalItems > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: "1.25rem",
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(92%, 720px)",
            background: "#1a1a1a",
            color: "#fff",
            borderRadius: "16px",
            padding: "0.9rem 1.25rem",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
            zIndex: 80,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <ShoppingBag size={20} color="var(--color-primary)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.98rem" }}>
                {totalItems} {totalItems === 1 ? "item" : "items"} • ${totalAmount.toFixed(2)}
              </div>
              <div style={{ fontSize: "0.78rem", color: "#ccc" }}>
                {cartRestaurantId && cartRestaurantId !== restaurantId
                  ? `Cart has items from ${cartRestaurantName || "another restaurant"}`
                  : restaurantName}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              onClick={openCart}
              className="btn"
              style={{
                background: "rgba(255,255,255,0.14)",
                color: "#fff",
                fontSize: "0.85rem",
                padding: "0.45rem 0.9rem",
              }}
            >
              View Cart
            </button>
            <Link
              href="/checkout"
              className="btn btn-primary"
              style={{ fontSize: "0.88rem", padding: "0.45rem 1rem" }}
            >
              Checkout <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
