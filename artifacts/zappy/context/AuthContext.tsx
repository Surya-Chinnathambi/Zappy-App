import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (name: string, phone: string, password: string, email?: string) => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = "zappy_token";
const USER_KEY = "zappy_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
          // Verify token is still valid
          try {
            const me = await apiRequest<User>("GET", "/auth/me", undefined, savedToken);
            setUser(me);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(me));
          } catch (err) {
            // Only clear auth for explicit token rejection (401/403).
            // Network errors or server hiccups should NOT log the user out.
            const msg = (err as Error)?.message ?? "";
            const isAuthError =
              msg === "Unauthorized" ||
              msg === "Invalid token" ||
              msg === "User not found" ||
              msg.includes("401") ||
              msg.includes("403");
            if (isAuthError) {
              await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
              setToken(null);
              setUser(null);
            }
            // else: transient network error — keep cached user logged in
          }
        }
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const saveAuth = async (t: string, u: User) => {
    setToken(t);
    setUser(u);
    await AsyncStorage.setItem(TOKEN_KEY, t);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
  };

  const login = async (phone: string, password: string) => {
    const { token: t, user: u } = await apiRequest<{ token: string; user: User }>(
      "POST",
      "/auth/login",
      { phone, password }
    );
    await saveAuth(t, u);
  };

  const register = async (name: string, phone: string, password: string, email?: string) => {
    const { token: t, user: u } = await apiRequest<{ token: string; user: User }>(
      "POST",
      "/auth/register",
      { name, phone, password, email }
    );
    await saveAuth(t, u);
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(updated));
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoggedIn: !!user, isLoading, login, register, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
