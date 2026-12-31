"use client";

import * as React from "react";
import { authClient } from "@/lib/auth/client";
import type { AuthUser } from "@/lib/auth/types";
import { publicEnv } from "@/lib/env";

const TOKEN_STORAGE_KEY = "krishihaat_access_token";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  refreshAuth: () => Promise<AuthUser | null>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

interface TokenResponse {
  success: boolean;
  data?: { token: string; user: AuthUser };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refreshAuth = React.useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/auth/token`, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        throw new Error("No active session");
      }
      const body = (await response.json()) as TokenResponse;
      if (!body.success || !body.data) throw new Error("No active session");

      setToken(body.data.token);
      setUser(body.data.user);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, body.data.token);
      }
      return body.data.user;
    } catch {
      setToken(null);
      setUser(null);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      return null;
    }
  }, []);

  React.useEffect(() => {
    let mounted = true;
    void (async () => {
      await refreshAuth();
      if (mounted) setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [refreshAuth]);

  const logout = React.useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Clear local state even if the network call fails.
    }
    setUser(null);
    setToken(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, token, loading, refreshAuth, setUser, logout }),
    [user, token, loading, refreshAuth, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
