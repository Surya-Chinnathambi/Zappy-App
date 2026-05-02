import { Platform } from "react-native";

function getApiBase(): string {
  // For native mobile (Expo Go / APK), route through the shared Replit dev domain
  // The REPLIT_DEV_DOMAIN is injected via the workflow environment
  if (Platform.OS !== "web") {
    const devDomain = process.env["EXPO_PUBLIC_API_URL"];
    if (devDomain) return devDomain;
    // Fallback: use the known domain pattern
    const replitDomain = process.env["REPLIT_DEV_DOMAIN"];
    if (replitDomain) return `https://${replitDomain}/api`;
  }
  // Web preview uses relative URL (same-origin proxy handles routing)
  return "/api";
}

const BASE = getApiBase();

export async function apiRequest<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error ?? "Request failed");
  }
  return res.json();
}

export interface ApiProduct {
  id: number;
  name: string;
  description?: string;
  price: string;
  mrp: string;
  unit: string;
  categoryId: number;
  imageUrl?: string;
  inStock: boolean;
  tag?: string;
  active: boolean;
}

export interface ApiCategory {
  id: number;
  slug: string;
  name: string;
  imageUrl?: string;
  color: string;
  active: boolean;
  sortOrder: number;
}

export interface ApiOrder {
  id: number;
  userId: number;
  items: any[];
  subtotal: string;
  deliveryFee: string;
  total: string;
  status: string;
  address: string;
  estimatedTime?: string;
  createdAt: string;
}
