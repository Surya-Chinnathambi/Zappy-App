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

const FOOD_IMAGE_MAP: Array<{ keywords: string[]; url: string }> = [
  { keywords: ["banana", "bananas"], url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop" },
  { keywords: ["mango", "alphonso", "kesar"], url: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400&h=400&fit=crop" },
  { keywords: ["apple", "apples"], url: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&h=400&fit=crop" },
  { keywords: ["orange", "oranges", "citrus"], url: "https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=400&fit=crop" },
  { keywords: ["grape", "grapes"], url: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&h=400&fit=crop" },
  { keywords: ["strawberry", "strawberries", "berry"], url: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&h=400&fit=crop" },
  { keywords: ["watermelon"], url: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop" },
  { keywords: ["milk", "dairy"], url: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop" },
  { keywords: ["bread", "loaf"], url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop" },
  { keywords: ["egg", "eggs"], url: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=400&fit=crop" },
  { keywords: ["tomato", "tamatar"], url: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&h=400&fit=crop" },
  { keywords: ["potato", "aloo"], url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop" },
  { keywords: ["onion", "pyaz"], url: "https://images.unsplash.com/photo-1508747703725-719777637510?w=400&h=400&fit=crop" },
  { keywords: ["spinach", "palak", "leafy"], url: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop" },
  { keywords: ["carrot", "gajar"], url: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=400&fit=crop" },
  { keywords: ["capsicum", "bell pepper"], url: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&h=400&fit=crop" },
  { keywords: ["cucumber", "kheera"], url: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&h=400&fit=crop" },
  { keywords: ["paneer", "cottage cheese"], url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop" },
  { keywords: ["cheese"], url: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=400&fit=crop" },
  { keywords: ["butter", "makhan"], url: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=400&fit=crop" },
  { keywords: ["yogurt", "curd", "dahi"], url: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop" },
  { keywords: ["chips", "wafer", "nachos"], url: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&h=400&fit=crop" },
  { keywords: ["biscuit", "cookie"], url: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop" },
  { keywords: ["chocolate"], url: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=400&h=400&fit=crop" },
  { keywords: ["juice", "cold drink", "soda", "cola"], url: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=400&fit=crop" },
  { keywords: ["coffee"], url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop" },
  { keywords: ["tea", "chai"], url: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop" },
  { keywords: ["rice", "chawal"], url: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=400&h=400&fit=crop" },
  { keywords: ["flour", "atta", "wheat"], url: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop" },
  { keywords: ["oil", "ghee"], url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop" },
  { keywords: ["shampoo", "hair"], url: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop" },
  { keywords: ["soap", "face wash", "cleanser"], url: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400&h=400&fit=crop" },
  { keywords: ["detergent", "cleaning", "dish"], url: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop" },
  { keywords: ["snack", "namkeen", "mixture"], url: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&h=400&fit=crop" },
  { keywords: ["lemon", "lime", "nimbu"], url: "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=400&h=400&fit=crop" },
  { keywords: ["corn", "maize", "sweet corn"], url: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&h=400&fit=crop" },
  { keywords: ["mushroom"], url: "https://images.unsplash.com/photo-1504545102780-26774c1bb073?w=400&h=400&fit=crop" },
  { keywords: ["garlic", "lahsun"], url: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=400&h=400&fit=crop" },
  { keywords: ["ginger", "adrak"], url: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400&h=400&fit=crop" },
];

function getProductImageUrl(name: string, imageUrl?: string | null): string {
  if (imageUrl && !imageUrl.includes("picsum")) return imageUrl;
  const lower = name.toLowerCase();
  for (const { keywords, url } of FOOD_IMAGE_MAP) {
    if (keywords.some((k) => lower.includes(k))) return url;
  }
  return `https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&h=400&fit=crop&sig=${encodeURIComponent(name)}`;
}

function toAppProduct(p: ApiProduct): AppProduct {
  return {
    id: String(p.id),
    name: p.name,
    price: Number(p.price),
    mrp: Number(p.mrp),
    unit: p.unit,
    categoryId: String(p.categoryId),
    image: getProductImageUrl(p.name, p.imageUrl),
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
      setProducts(prods.filter((p) => p.active).map(toAppProduct));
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
  return products.filter((p) => p.tag === "bestseller" && p.inStock).slice(0, 8);
}

export function getOfferProducts(products: AppProduct[]) {
  return products.filter((p) => p.tag === "offer" && p.inStock);
}

export function getTopPicksProducts(products: AppProduct[]) {
  return [...products]
    .filter((p) => p.inStock && p.mrp > p.price)
    .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
    .slice(0, 8);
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
