import React, { createContext, useContext, useEffect, useState } from "react";
import { api, User } from "@/lib/api";
import { saveAuth, clearAuth, getStoredUser } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) {
      api.me().then(setUser).catch(() => {
        clearAuth();
        setUser(null);
      });
    }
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
