import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest, ApiProduct, ApiCategory } from "@/lib/api";

export interface AppProduct {
  id: string;
  name: string;
  price: number;
  mrp: number;
  unit: string;
  categoryId: string;
  image: string;
  inStock: boolean;
  tag?: string;
  description: string;
}

export interface AppCategory {
  id: string;
  name: string;
  image: string | null;
  color: string;
}

interface DataContextType {
  products: AppProduct[];
  categories: AppCategory[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const DataContext = createContext<DataContextType | null>(null);

function toAppProduct(p: ApiProduct): AppProduct {
  return {
    id: String(p.id),
    name: p.name,
    price: Number(p.price),
    mrp: Number(p.mrp),
    unit: p.unit,
    categoryId: String(p.categoryId),
    image: p.imageUrl ?? `https://picsum.photos/seed/${p.name}/300/300`,
    inStock: p.inStock,
    tag: p.tag ?? undefined,
    description: p.description ?? "",
  };
}

function toAppCategory(c: ApiCategory): AppCategory {
  return {
    id: String(c.id),
    name: c.name,
    image: c.imageUrl ?? null,
    color: c.color,
  };
}

// Category slug → local image fallback mapping
const CAT_SLUG_IMAGES: Record<string, any> = {
  fruits_vegetables: require("@/assets/images/cat_fruits.png"),
  dairy_breakfast: require("@/assets/images/cat_dairy.png"),
  snacks_beverages: require("@/assets/images/cat_snacks.png"),
  personal_care: require("@/assets/images/cat_personal.png"),
  cleaning: require("@/assets/images/cat_cleaning.png"),
  vegetables: require("@/assets/images/cat_vegetables.png"),
};

function toAppCategoryWithImage(c: ApiCategory): AppCategory {
  return {
    id: String(c.id),
    name: c.name,
    image: CAT_SLUG_IMAGES[c.slug] ?? null,
    color: c.color,
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<AppProduct[]>([]);
  const [categories, setCategories] = useState<AppCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats] = await Promise.all([
        apiRequest<ApiProduct[]>("GET", "/products"),
        apiRequest<ApiCategory[]>("GET", "/categories"),
      ]);
      setProducts(prods.filter((p) => p.active && p.inStock).map(toAppProduct));
      setCategories(cats.filter((c) => c.active).map(toAppCategoryWithImage));
    } catch (e: any) {
      setError(e.message ?? "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <DataContext.Provider value={{ products, categories, loading, error, refresh: load }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be inside DataProvider");
  return ctx;
}

export function getFeaturedProducts(products: AppProduct[]) {
  return products.filter((p) => p.tag === "bestseller").slice(0, 8);
}

export function getOfferProducts(products: AppProduct[]) {
  return products.filter((p) => p.tag === "offer");
}

export function getProductsByCategory(products: AppProduct[], categoryId: string) {
  return products.filter((p) => p.categoryId === categoryId);
}

export function getProductById(products: AppProduct[], id: string) {
  return products.find((p) => p.id === id);
}

export function searchProducts(products: AppProduct[], query: string) {
  const q = query.toLowerCase();
  return products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
  );
}
