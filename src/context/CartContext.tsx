"use client";

import React, { createContext, useContext, useCallback, useState, useSyncExternalStore } from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
};

export type RestaurantMeta = {
  restaurantName?: string | null;
  restaurantSlug?: string | null;
};

type CartState = {
  items: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  restaurantSlug: string | null;
};

export type AddItemResult = "added" | "conflict";

type CartContextType = {
  items: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  restaurantSlug: string | null;
  addItem: (item: CartItem, restaurantId: string, meta?: RestaurantMeta, forceReplace?: boolean) => AddItemResult;
  replaceCart: (items: CartItem[], restaurantId: string, meta?: RestaurantMeta) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalAmount: number;
  totalItems: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const STORAGE_KEY = "cravehub_cart";
const CART_EVENT = "cravehub-cart-change";
const EMPTY_CART: CartState = {
  items: [],
  restaurantId: null,
  restaurantName: null,
  restaurantSlug: null,
};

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
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter(
          (i): i is CartItem =>
            Boolean(i) &&
            typeof i.id === "string" &&
            typeof i.name === "string" &&
            typeof i.price === "number" &&
            typeof i.quantity === "number" &&
            i.quantity > 0
        )
      : [];
    const normalized: CartState =
      items.length === 0
        ? EMPTY_CART
        : {
            items,
            restaurantId: typeof parsed.restaurantId === "string" ? parsed.restaurantId : null,
            restaurantName: typeof parsed.restaurantName === "string" ? parsed.restaurantName : null,
            restaurantSlug: typeof parsed.restaurantSlug === "string" ? parsed.restaurantSlug : null,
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
  if (localStorage.getItem("cravebite_cart")) {
    localStorage.removeItem("cravebite_cart");
  }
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
  const [isCartOpen, setIsCartOpen] = useState(false);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const replaceCart = useCallback(
    (items: CartItem[], resId: string, meta?: RestaurantMeta) => {
      if (items.length === 0) {
        writeCartState(EMPTY_CART);
        return;
      }
      writeCartState({
        items,
        restaurantId: resId,
        restaurantName: meta?.restaurantName ?? null,
        restaurantSlug: meta?.restaurantSlug ?? null,
      });
    },
    []
  );

  const addItem = useCallback(
    (item: CartItem, resId: string, meta?: RestaurantMeta, forceReplace = false): AddItemResult => {
      const current = readCartSnapshot();
      if (current.restaurantId && current.restaurantId !== resId && current.items.length > 0 && !forceReplace) {
        return "conflict";
      }

      if (forceReplace && current.restaurantId !== resId) {
        writeCartState({
          items: [{ ...item }],
          restaurantId: resId,
          restaurantName: meta?.restaurantName ?? null,
          restaurantSlug: meta?.restaurantSlug ?? null,
        });
        return "added";
      }

      const existing = current.items.find((i) => i.id === item.id);
      const nextItems = existing
        ? current.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
          )
        : [...current.items, item];

      writeCartState({
        items: nextItems,
        restaurantId: resId,
        restaurantName: meta?.restaurantName ?? current.restaurantName ?? null,
        restaurantSlug: meta?.restaurantSlug ?? current.restaurantSlug ?? null,
      });
      return "added";
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    const current = readCartSnapshot();
    const nextItems = current.items.filter((i) => i.id !== id);
    if (nextItems.length === 0) {
      writeCartState(EMPTY_CART);
      return;
    }
    writeCartState({
      items: nextItems,
      restaurantId: current.restaurantId,
      restaurantName: current.restaurantName,
      restaurantSlug: current.restaurantSlug,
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
        restaurantName: current.restaurantName,
        restaurantSlug: current.restaurantSlug,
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
        restaurantName: state.restaurantName,
        restaurantSlug: state.restaurantSlug,
        addItem,
        replaceCart,
        removeItem,
        updateQuantity,
        clearCart,
        totalAmount,
        totalItems,
        isCartOpen,
        openCart,
        closeCart,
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
