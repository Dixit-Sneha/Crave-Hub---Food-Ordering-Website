"use client";

import React, { createContext, useContext, useCallback, useSyncExternalStore } from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
};

type CartState = {
  items: CartItem[];
  restaurantId: string | null;
};

type CartContextType = {
  items: CartItem[];
  restaurantId: string | null;
  addItem: (item: CartItem, restaurantId: string) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalAmount: number;
  totalItems: number;
};

const STORAGE_KEY = "cravehub_cart";
const CART_EVENT = "cravehub-cart-change";
const EMPTY_CART: CartState = { items: [], restaurantId: null };

let cachedRaw: string | null = null;
let cachedState: CartState = EMPTY_CART;

function readCartSnapshot(): CartState {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("cravebite_cart");
    if (!raw) {
      cachedRaw = null;
      cachedState = EMPTY_CART;
      return EMPTY_CART;
    }
    if (raw === cachedRaw) {
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<CartState>;
    const normalized: CartState = {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      restaurantId: typeof parsed.restaurantId === "string" ? parsed.restaurantId : null,
    };
    cachedRaw = raw;
    cachedState = normalized;
    return normalized;
  } catch {
    return EMPTY_CART;
  }
}

function writeCartState(next: CartState): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedState = next;
  localStorage.setItem(STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribeCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeCart, readCartSnapshot, () => EMPTY_CART);

  const addItem = useCallback((item: CartItem, resId: string) => {
    const current = readCartSnapshot();
    if (current.restaurantId && current.restaurantId !== resId && current.items.length > 0) {
      if (!window.confirm("Adding items from a different restaurant will clear your current cart. Proceed?")) {
        return;
      }
      writeCartState({ items: [{ ...item }], restaurantId: resId });
      return;
    }

    const existing = current.items.find((i) => i.id === item.id);
    const nextItems = existing
      ? current.items.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
        )
      : [...current.items, item];

    writeCartState({ items: nextItems, restaurantId: resId });
  }, []);

  const removeItem = useCallback((id: string) => {
    const current = readCartSnapshot();
    const nextItems = current.items.filter((i) => i.id !== id);
    writeCartState({
      items: nextItems,
      restaurantId: nextItems.length === 0 ? null : current.restaurantId,
    });
  }, []);

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(id);
        return;
      }
      const current = readCartSnapshot();
      writeCartState({
        items: current.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        restaurantId: current.restaurantId,
      });
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    writeCartState(EMPTY_CART);
  }, []);

  const totalAmount = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        restaurantId: state.restaurantId,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalAmount,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
