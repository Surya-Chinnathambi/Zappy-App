import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppProduct } from "@/context/DataContext";
import { apiRequest } from "@/lib/api";

export interface CartItem extends AppProduct {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  status: string;
  date: string;
  address: string;
  estimatedTime?: string;
}

interface CartContextType {
  items: CartItem[];
  orders: Order[];
  savedForLater: AppProduct[];
  addToCart: (product: AppProduct) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  placeOrder: (address: string, token: string | null, couponDiscount?: number) => Promise<void>;
  refreshOrders: (token: string) => Promise<void>;
  cancelOrder: (orderId: string, token: string | null) => Promise<void>;
  saveForLater: (productId: string) => void;
  moveToCart: (productId: string) => void;
  removeSavedItem: (productId: string) => void;
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

const CartContext = createContext<CartContextType | null>(null);

const CART_KEY = "zappy_cart";
const ORDERS_KEY = "zappy_orders";
const SAVED_KEY = "zappy_saved_later";
const DELIVERY_FEE = 19;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [savedForLater, setSavedForLater] = useState<AppProduct[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const cartData = await AsyncStorage.getItem(CART_KEY);
        const ordersData = await AsyncStorage.getItem(ORDERS_KEY);
        const savedData = await AsyncStorage.getItem(SAVED_KEY);
        if (cartData) setItems(JSON.parse(cartData));
        if (ordersData) setOrders(JSON.parse(ordersData));
        if (savedData) setSavedForLater(JSON.parse(savedData));
      } catch {}
    })();
  }, []);

  const saveCart = useCallback(async (newItems: CartItem[]) => {
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(newItems));
  }, []);

  const saveOrders = useCallback(async (newOrders: Order[]) => {
    await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(newOrders));
  }, []);

  const saveSaved = useCallback(async (saved: AppProduct[]) => {
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }, []);

  const addToCart = useCallback(
    (product: AppProduct) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        let updated: CartItem[];
        if (existing) {
          updated = prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        } else {
          updated = [...prev, { ...product, quantity: 1 }];
        }
        saveCart(updated);
        return updated;
      });
    },
    [saveCart]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setItems((prev) => {
        const updated = prev.filter((i) => i.id !== productId);
        saveCart(updated);
        return updated;
      });
    },
    [saveCart]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      setItems((prev) => {
        let updated: CartItem[];
        if (quantity <= 0) {
          updated = prev.filter((i) => i.id !== productId);
        } else {
          updated = prev.map((i) =>
            i.id === productId ? { ...i, quantity } : i
          );
        }
        saveCart(updated);
        return updated;
      });
    },
    [saveCart]
  );

  const clearCart = useCallback(async () => {
    setItems([]);
    await AsyncStorage.removeItem(CART_KEY);
  }, []);

  const saveForLater = useCallback(
    (productId: string) => {
      setItems((prevItems) => {
        const item = prevItems.find((i) => i.id === productId);
        if (!item) return prevItems;
        const updatedCart = prevItems.filter((i) => i.id !== productId);
        saveCart(updatedCart);
        setSavedForLater((prevSaved) => {
          const exists = prevSaved.find((p) => p.id === productId);
          if (exists) return prevSaved;
          const updatedSaved = [...prevSaved, item];
          saveSaved(updatedSaved);
          return updatedSaved;
        });
        return updatedCart;
      });
    },
    [saveCart, saveSaved]
  );

  const moveToCart = useCallback(
    (productId: string) => {
      setSavedForLater((prevSaved) => {
        const item = prevSaved.find((p) => p.id === productId);
        if (!item) return prevSaved;
        const updatedSaved = prevSaved.filter((p) => p.id !== productId);
        saveSaved(updatedSaved);
        addToCart(item);
        return updatedSaved;
      });
    },
    [saveSaved, addToCart]
  );

  const removeSavedItem = useCallback(
    (productId: string) => {
      setSavedForLater((prev) => {
        const updated = prev.filter((p) => p.id !== productId);
        saveSaved(updated);
        return updated;
      });
    },
    [saveSaved]
  );

  const cancelOrder = useCallback(async (orderId: string, token: string | null) => {
    if (token) {
      try {
        await apiRequest("PATCH", `/orders/${orderId}`, { status: "cancelled" }, token);
      } catch {}
    }
    setOrders((prev) => {
      const updated = prev.map((o) => o.id === orderId ? { ...o, status: "cancelled" } : o);
      saveOrders(updated);
      return updated;
    });
  }, [saveOrders]);

  const refreshOrders = useCallback(async (token: string) => {
    try {
      const apiOrders = await apiRequest<any[]>("GET", "/orders/mine", undefined, token);
      const mapped: Order[] = apiOrders.map((o) => ({
        id: String(o.id),
        items: o.items ?? [],
        total: Number(o.total),
        subtotal: Number(o.subtotal),
        deliveryFee: Number(o.deliveryFee),
        status: o.status,
        date: o.createdAt,
        address: o.address,
        estimatedTime: o.estimatedTime,
      }));
      setOrders(mapped);
      await saveOrders(mapped);
    } catch {}
  }, [saveOrders]);

  const placeOrder = useCallback(
    async (address: string, token: string | null, couponDiscount = 0) => {
      const sub = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const fee = DELIVERY_FEE;
      const tot = sub + fee - couponDiscount;

      if (token) {
        try {
          // Only send product IDs + quantities — prices are verified server-side
          const orderItems = items.map((i) => ({
            id: Number(i.id),
            quantity: i.quantity,
          }));
          const result = await apiRequest<{
            id: number;
            status: string;
            estimatedTime?: string;
            subtotal: string;
            deliveryFee: string;
            total: string;
          }>(
            "POST",
            "/orders",
            { items: orderItems, address, estimatedTime: "10-15 mins" },
            token
          );
          // Use server-calculated totals (not client-side)
          const serverSub = parseFloat(result.subtotal) || sub;
          const serverFee = parseFloat(result.deliveryFee) || fee;
          const serverTot = parseFloat(result.total) || tot;
          const newOrder: Order = {
            id: String(result.id),
            items: [...items],
            total: serverTot,
            subtotal: serverSub,
            deliveryFee: serverFee,
            discount: couponDiscount > 0 ? couponDiscount : undefined,
            status: result.status ?? "processing",
            date: new Date().toISOString(),
            address,
            estimatedTime: result.estimatedTime ?? "10-15 mins",
          };
          setOrders((prev) => {
            const updated = [newOrder, ...prev];
            saveOrders(updated);
            return updated;
          });
          await clearCart();
          return;
        } catch {
        }
      }

      const newOrder: Order = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        items: [...items],
        total: tot,
        subtotal: sub,
        deliveryFee: fee,
        discount: couponDiscount > 0 ? couponDiscount : undefined,
        status: "processing",
        date: new Date().toISOString(),
        address,
        estimatedTime: "10-15 mins",
      };
      setOrders((prev) => {
        const updated = [newOrder, ...prev];
        saveOrders(updated);
        return updated;
      });
      await clearCart();
    },
    [items, clearCart, saveOrders]
  );

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        items,
        orders,
        savedForLater,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        placeOrder,
        refreshOrders,
        cancelOrder,
        saveForLater,
        moveToCart,
        removeSavedItem,
        itemCount,
        subtotal,
        deliveryFee,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
