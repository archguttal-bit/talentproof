"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { User } from "@/lib/types";
import { useRouter } from "next/navigation";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<string | null>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    position?: string;
    company?: string;
  }) => Promise<{ success: boolean; message: string; errors?: Record<string, string> }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => null,
  register: async () => ({ success: false, message: "" }),
  logout: () => {},
  updateUser: () => {},
  loading: true,
});

export function useAuth() {
  return useContext(AuthContext);
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("talentproof_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {
        if (process.env.NODE_ENV === "development") console.error("[Providers] failed to parse stored user:", e);
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data);
      localStorage.setItem("talentproof_user", JSON.stringify(data));
      return null;
    }
    return data.error || "Invalid email or password";
  }, []);

  const register = useCallback(
    async (fields: {
      name: string;
      email: string;
      password: string;
      position?: string;
      company?: string;
    }): Promise<{ success: boolean; message: string; errors?: Record<string, string> }> => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        localStorage.setItem("talentproof_user", JSON.stringify(data.user));
        return { success: true, message: data.message || "Account created!" };
      }
      return { success: false, message: "", errors: data.errors || { form: "Registration failed" } };
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("talentproof_user");
    router.push("/");
  }, [router]);

  const updateUser = useCallback(
    (updates: Partial<User>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...updates };
        localStorage.setItem("talentproof_user", JSON.stringify(updated));
        return updated;
      });
      fetch("/api/auth/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user?.id, ...updates }),
      }).catch((err) => {
        if (process.env.NODE_ENV === "development") console.error("[Providers] update failed:", err);
      });
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
