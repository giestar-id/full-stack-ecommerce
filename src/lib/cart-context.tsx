"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useAuth } from "./auth-context";

export type CartItem = {
  id: string | number;
  name: string;
  price: number;
  img: string;
  quantity: number;
  size: string;
  color: string;
};

type CartContext = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string | number, size: string, color: string) => void;
  updateQuantity: (id: string | number, size: string, color: string, qty: number) => void;
  totalItems: number;
  totalPrice: number;
  clearCart: () => void;
};

const CartCtx = createContext<CartContext | null>(null);
const CART_STORAGE_KEY = "giestar_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user, isLoading: isAuthLoading } = useAuth();

  // Load initial cart (from local storage or DB)
  useEffect(() => {
    if (isAuthLoading) return;

    async function initCart() {
      const localCartStr = localStorage.getItem(CART_STORAGE_KEY);
      const localCart: CartItem[] = localCartStr ? JSON.parse(localCartStr) : [];

      if (!user) {
        setItems(localCart);
        setIsLoaded(true);
        return;
      }

      // User is logged in
      try {
        // Sync local cart to DB if it has items
        if (localCart.length > 0) {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(localCart),
          });
          localStorage.removeItem(CART_STORAGE_KEY); // clear local after sync
        }

        // Fetch user's cart from DB
        const res = await fetch("/api/cart");
        if (res.ok) {
          const dbCart = await res.json();
          setItems(dbCart || []);
        }
      } catch (err) {
        console.error("Failed to load DB cart", err);
      } finally {
        setIsLoaded(true);
      }
    }

    initCart();
  }, [user, isAuthLoading]);

  // Save to local storage for guests whenever items change
  useEffect(() => {
    if (isLoaded && !user) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded, user]);

  const addItem = useCallback(
    async (item: Omit<CartItem, "quantity">) => {
      // Optimistic update
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.id === item.id && i.size === item.size && i.color === item.color,
        );
        if (existing) {
          return prev.map((i) =>
            i.id === item.id && i.size === item.size && i.color === item.color
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });

      // Sync to DB if logged in
      if (user) {
        try {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...item, quantity: 1, replaceQty: false }),
          });
        } catch (e) {
          console.error("Failed to add item to DB", e);
        }
      }
    },
    [user],
  );

  const removeItem = useCallback(
    async (id: string | number, size: string, color: string) => {
      setItems((prev) =>
        prev.filter((i) => !(i.id === id && i.size === size && i.color === color)),
      );

      if (user) {
        try {
          await fetch(`/api/cart?productId=${id}&size=${encodeURIComponent(size)}&color=${encodeURIComponent(color)}`, {
            method: "DELETE",
          });
        } catch (e) {
          console.error("Failed to remove item from DB", e);
        }
      }
    },
    [user],
  );

  const updateQuantity = useCallback(
    async (id: string | number, size: string, color: string, qty: number) => {
      if (qty < 1) return;
      
      setItems((prev) =>
        prev.map((i) =>
          i.id === id && i.size === size && i.color === color
            ? { ...i, quantity: qty }
            : i,
        ),
      );

      if (user) {
        try {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, size, color, quantity: qty, replaceQty: true }),
          });
        } catch (e) {
          console.error("Failed to update item quantity in DB", e);
        }
      }
    },
    [user],
  );

  const clearCart = useCallback(async () => {
    setItems([]);
    if (!user) {
      localStorage.removeItem(CART_STORAGE_KEY);
    } else {
      // In a full implementation, you'd want a DELETE /api/cart/all endpoint
      // For now, we manually delete each or just leave it out 
    }
  }, [user]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartCtx.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        totalItems,
        totalPrice,
        clearCart,
      }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
