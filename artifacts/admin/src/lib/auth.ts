import { User } from "./api";

const TOKEN_KEY = "zappy_admin_token";
const USER_KEY = "zappy_admin_user";

export function saveAuth(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function isAdmin(user: User | null): boolean {
  return user?.role === "admin" || user?.role === "superadmin";
}

export function isSuperAdmin(user: User | null): boolean {
  return user?.role === "superadmin";
}
