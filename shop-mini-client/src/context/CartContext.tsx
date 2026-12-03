import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { CartItem } from "../utils/cart";
import { addToCart, calcTotal, countItems, removeFromCart, updateQuantity } from "../utils/cart";
import { CartContext } from "./cart-context";
import type { CartContextValue } from "./cart-context";

const STORAGE_KEY = "shopmini-cart";

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  // Mỗi khi giỏ hàng đổi, lưu vào localStorage để F5 không bị mất
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),
    add: (product, quantity = 1) => setItems((prev) => addToCart(prev, product, quantity)),
    changeQuantity: (id, quantity) => setItems((prev) => updateQuantity(prev, id, quantity)),
    remove: (id) => setItems((prev) => removeFromCart(prev, id)),
    clear: () => setItems([]),
  };

  // React 19: dùng thẳng <CartContext> làm Provider
  return <CartContext value={value}>{children}</CartContext>;
}
