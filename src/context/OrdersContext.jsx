import { createContext, useContext, useState, useEffect } from "react";

/**
 * OrdersContext – persists the user's order history in localStorage.
 *
 * Each order shape:
 *   { id, date, items: [{ ...book, qty }], total, cancelledAt?: string }
 */

const OrdersContext = createContext(null);

const STORAGE_KEY = "bookworm_orders";

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Sync to localStorage whenever orders change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  /**
   * Place a new order from the current cart items.
   * @param {Array}  items – cart items array (each has qty, price, etc.)
   * @param {number} total – grand total paid
   */
  const placeOrder = (items, total) => {
    if (!items || items.length === 0) return;
    const newOrder = {
      id: Date.now(),
      date: new Date().toISOString(),
      items: items.map((i) => ({ ...i })),
      total,
      cancelledAt: null,
    };
    setOrders((prev) => [newOrder, ...prev]);
  };

  /**
   * Cancel an order by id.
   * Only allowed within 48 hours of placement (caller should also guard in UI).
   */
  const cancelOrder = (id) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, cancelledAt: new Date().toISOString() } : o
      )
    );
  };

  const clearOrders = () => setOrders([]);

  return (
    <OrdersContext.Provider value={{ orders, placeOrder, cancelOrder, clearOrders }}>
      {children}
    </OrdersContext.Provider>
  );
}

export const useOrders = () => useContext(OrdersContext);
