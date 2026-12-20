"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import api from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("salonbook_token");
    localStorage.removeItem("salonbook_user");
    setToken(null);
    setUser(null);
    void authClient.signOut().catch(() => {
      // Ignore if no Better Auth session exists
    });
  }, []);

  const login = useCallback((newToken: string, newUser: User) => {
    localStorage.setItem("salonbook_token", newToken);
    localStorage.setItem("salonbook_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const storedToken = localStorage.getItem("salonbook_token");
      if (!storedToken) {
        setUser(null);
        setToken(null);
        return;
      }

      const { data } = await api.get<{ user: User }>("/auth/me");
      if (data?.user) {
        setUser(data.user);
        setToken(storedToken);
        localStorage.setItem("salonbook_user", JSON.stringify(data.user));
      }
    } catch {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      const storedToken = localStorage.getItem("salonbook_token");
      const storedUser = localStorage.getItem("salonbook_user");

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser) as User);
          await refreshUser();
        } catch {
          logout();
        } finally {
          if (active) setLoading(false);
        }
        return;
      }

      // Bridge Better Auth session (e.g. after Google OAuth redirect) into app JWT
      try {
        const sessionResult = await authClient.getSession();
        if (sessionResult?.data?.user) {
          const { data } = await api.post<{ token: string; user: User }>(
            "/auth/token",
          );
          if (active && data?.token && data?.user) {
            login(data.token, data.user);
          }
        }
      } catch {
        // Not signed in via Better Auth
      } finally {
        if (active) setLoading(false);
      }
    };

    void initAuth();
    return () => {
      active = false;
    };
  }, [refreshUser, login, logout]);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
