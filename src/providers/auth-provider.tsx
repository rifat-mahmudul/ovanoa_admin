"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, getAccessToken, setAccessToken } from "@/lib/axios";
import type { User } from "@/types";

export type AuthModalType =
  | "signin"
  | "signup"
  | "forget"
  | "otp"
  | "password"
  | "country"
  | null;

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  country: string;
  setCountryPreference: (country: string) => void;
  setAuthSession: (token: string, user: User) => void;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
  activeModal: AuthModalType;
  openAuthModal: (modal: AuthModalType) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const COUNTRY_KEY = "ovanoa_country";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState<AuthModalType>(null);
  const [country, setCountry] = useState("US");

  useEffect(() => {
    const savedCountry = window.localStorage.getItem(COUNTRY_KEY);
    if (savedCountry) setCountry(savedCountry);
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await api.get("/auth/me");
      const fetched: User = res.data?.data;
      setUser(fetched);
      return fetched;
    } catch {
      setAccessToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const setAuthSession = useCallback((token: string, nextUser: User) => {
    setAccessToken(token);
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore logout network errors
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const setCountryPreference = useCallback((nextCountry: string) => {
    setCountry(nextCountry);
    window.localStorage.setItem(COUNTRY_KEY, nextCountry);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        country,
        setCountryPreference,
        setAuthSession,
        refreshUser,
        logout,
        activeModal,
        openAuthModal: setActiveModal,
        closeAuthModal: () => setActiveModal(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
