import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppProduct } from "@/context/DataContext";

interface WishlistContextType {
  wishlist: AppProduct[];
  toggle: (product: AppProduct) => void;
  isWishlisted: (id: string) => boolean;
  count: number;
}

const WishlistContext = createContext<WishlistContextType | null>(null);
const WISHLIST_KEY = "zappy_wishlist";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<AppProduct[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await AsyncStorage.getItem(WISHLIST_KEY);
        if (data) setWishlist(JSON.parse(data));
      } catch {}
    })();
  }, []);

  const save = useCallback(async (items: AppProduct[]) => {
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  }, []);

  const toggle = useCallback(
    (product: AppProduct) => {
      setWishlist((prev) => {
        const exists = prev.find((p) => p.id === product.id);
        const updated = exists
          ? prev.filter((p) => p.id !== product.id)
          : [...prev, product];
        save(updated);
        return updated;
      });
    },
    [save]
  );

  const isWishlisted = useCallback(
    (id: string) => wishlist.some((p) => p.id === id),
    [wishlist]
  );

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted, count: wishlist.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be inside WishlistProvider");
  return ctx;
}
