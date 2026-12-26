"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { getToken, recipeApi, removeToken, saveToken } from "../_lib/api";
import { User } from "../_lib/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readUserFromToken(token: string): User | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));

    const isExpired = payload.exp * 1000 < Date.now();
    if (isExpired) return null;

    return { _id: payload._id, username: payload.username, email: payload.email };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const savedUser = token ? readUserFromToken(token) : null;
    if (token && !savedUser) removeToken();
    setUser(savedUser);
    setIsLoading(false);
    recipeApi.getAll().catch(() => {});
  }, []);

  const login = (token: string) => {
    saveToken(token);
    setUser(readUserFromToken(token));
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
