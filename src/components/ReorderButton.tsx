"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useCart, type CartItem } from "@/context/CartContext";

export function ReorderButton({
  restaurantId,
  restaurantName,
  restaurantSlug,
  items,
}: {
  restaurantId: string;
  restaurantName: string;
  restaurantSlug: string;
  items: CartItem[];
}) {
  const { replaceCart } = useCart();
  const router = useRouter();

  const handleReorder = () => {
    if (items.length === 0) return;
    replaceCart(items, restaurantId, { restaurantName, restaurantSlug });
    router.push("/checkout");
  };

  return (
    <button
      type="button"
      onClick={handleReorder}
      className="btn btn-secondary"
      style={{ fontSize: "0.85rem", padding: "0.4rem 0.9rem" }}
    >
      <RotateCcw size={14} /> Reorder
    </button>
  );
}
