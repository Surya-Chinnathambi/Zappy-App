const BASE = "/api";

function getToken() {
  return localStorage.getItem("zappy_admin_token");
}

function authHeaders() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: authHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error ?? "Request failed");
  }
  return res.json();
}

export const api = {
  // Auth
  login: (phone: string, password: string) =>
    req<{ token: string; user: User }>("POST", "/auth/login", { phone, password }),
  register: (data: { name: string; phone: string; email?: string; password: string }) =>
    req<{ token: string; user: User }>("POST", "/auth/register", data),
  me: () => req<User>("GET", "/auth/me"),

  // Ads
  getAds: () => req<Ad[]>("GET", "/ads"),
  createAd: (data: Partial<Ad>) => req<Ad>("POST", "/ads", data),
  updateAd: (id: number, data: Partial<Ad>) => req<Ad>("PUT", `/ads/${id}`, data),
  deleteAd: (id: number) => req<{ success: boolean }>("DELETE", `/ads/${id}`),

  // Stats
  stats: () => req<Stats>("GET", "/admin/stats"),

  // Products
  getProducts: () => req<Product[]>("GET", "/products"),
  createProduct: (data: Partial<Product>) => req<Product>("POST", "/products", data),
  updateProduct: (id: number, data: Partial<Product>) => req<Product>("PUT", `/products/${id}`, data),
  deleteProduct: (id: number) => req<{ success: boolean }>("DELETE", `/products/${id}`),

  // Categories
  getCategories: () => req<Category[]>("GET", "/categories"),
  createCategory: (data: Partial<Category>) => req<Category>("POST", "/categories", data),
  updateCategory: (id: number, data: Partial<Category>) => req<Category>("PUT", `/categories/${id}`, data),
  deleteCategory: (id: number) => req<{ success: boolean }>("DELETE", `/categories/${id}`),

  // Orders
  getOrders: () => req<AdminOrder[]>("GET", "/orders"),
  updateOrderStatus: (id: number, status: string) =>
    req<AdminOrder>("PUT", `/orders/${id}/status`, { status }),

  // Admin users
  getUsers: () => req<User[]>("GET", "/admin/users"),
  updateUserRole: (id: number, role: string) =>
    req<User>("PUT", `/admin/users/${id}/role`, { role }),
  createAdminUser: (data: { name: string; phone: string; password: string; role: string }) =>
    req<User>("POST", "/admin/users", data),
};

export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  role: "customer" | "admin" | "superadmin";
  address?: string;
  createdAt?: string;
}

export interface Product {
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
  createdAt?: string;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  imageUrl?: string;
  color: string;
  active: boolean;
  sortOrder: number;
}

export interface AdminOrder {
  id: number;
  userId: number;
  items: CartItem[];
  subtotal: string;
  deliveryFee: string;
  total: string;
  status: "processing" | "confirmed" | "out_for_delivery" | "delivered" | "cancelled";
  address: string;
  estimatedTime?: string;
  createdAt: string;
  updatedAt: string;
  userName?: string;
  userPhone?: string;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface Ad {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  imageUrl?: string;
  bgColor: string;
  accentColor: string;
  emoji: string;
  type: string;
  link: string;
  tag: string;
  active: boolean;
  sortOrder: number;
  createdAt?: string;
}

export interface Stats {
  users: number;
  orders: number;
  products: number;
  revenue: string;
  recentOrders: Array<{
    id: number;
    total: string;
    status: string;
    createdAt: string;
    userName?: string;
    userPhone?: string;
  }>;
}
