"use client";

import Link from "next/link";
import { Pizza, Utensils, Soup, Flame, Leaf, Fish, FlameKindling, Coffee } from "lucide-react";

export function CuisineCarousel() {
  const cuisines = [
    { name: "Italian", icon: Pizza, color: "#ff5722" },
    { name: "Indian", icon: Flame, color: "#e65100" },
    { name: "Chinese", icon: Soup, color: "#e91e63" },
    { name: "Fast Food", icon: Utensils, color: "#795548" },
    { name: "Healthy", icon: Leaf, color: "#4caf50" },
    { name: "Japanese", icon: Fish, color: "#2196f3" },
    { name: "Mexican", icon: FlameKindling, color: "#ff9800" },
    { name: "Cafe", icon: Coffee, color: "#9c27b0" },
  ];

  return (
    <div style={{ padding: "4rem 0" }}>
      <div className="container">
        <h3 style={{ fontSize: "1.5rem", marginBottom: "2rem", textAlign: "center" }}>Explore by Cuisine</h3>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          {cuisines.map((c) => (
            <Link
              href={`/restaurants?cuisine=${encodeURIComponent(c.name)}`}
              key={c.name}
              className="glass-card"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: "140px",
                height: "140px",
                gap: "1rem",
                textDecoration: "none",
                color: "var(--color-text)",
              }}
            >
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: `${c.color}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: c.color,
                }}
              >
                <c.icon size={32} />
              </div>
              <span style={{ fontWeight: 600 }}>{c.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
