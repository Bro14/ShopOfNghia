import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/auth";
import * as authService from "../services/authService";
import { TOKEN_KEY } from "../services/api";
import { AuthContext } from "./auth-context";
import type { AuthContextValue } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;

    let cancelled = false;
    authService
      .getMe()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const saveSession = (token: string, u: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
    return u;
  };

  const value: AuthContextValue = {
    user,
    loading,
    login: async (email, password) => {
      const { token, user: u } = await authService.login(email, password);
      return saveSession(token, u);
    },
    register: async (fullName, email, password) => {
      const { token, user: u } = await authService.register(fullName, email, password);
      return saveSession(token, u);
    },
    logout: () => {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
