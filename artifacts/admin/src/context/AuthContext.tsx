import React, { createContext, useContext, useEffect, useState } from "react";
import { api, User } from "@/lib/api";
import { saveAuth, clearAuth, getStoredUser, getToken } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function fetchMeWithToken(token: string): Promise<User> {
  const res = await fetch("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Invalid token");
  return res.json();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      // Check for ?token= passed from the Zappy app for seamless SSO
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get("token");
      if (urlToken) {
        try {
          const me = await fetchMeWithToken(urlToken);
          if (me.role === "admin" || me.role === "superadmin") {
            saveAuth(urlToken, me);
            setUser(me);
            // Clean the token from the URL
            params.delete("token");
            const newSearch = params.toString();
            window.history.replaceState({}, "", window.location.pathname + (newSearch ? `?${newSearch}` : ""));
            setIsLoading(false);
            return;
          }
        } catch {
          // Invalid token from URL — fall through to stored auth
        }
      }

      // Fall back to stored session
      const stored = getStoredUser();
      const storedToken = getToken();
      if (stored && storedToken) {
        try {
          const me = await fetchMeWithToken(storedToken);
          saveAuth(storedToken, me);
          setUser(me);
        } catch {
          clearAuth();
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    })();
  }, []);

  const login = async (phone: string, password: string) => {
    setIsLoading(true);
    try {
      const { token, user } = await api.login(phone, password);
      if (user.role !== "admin" && user.role !== "superadmin") {
        throw new Error("Access denied. Admin credentials required.");
      }
      saveAuth(token, user);
      setUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    clearAuth();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
