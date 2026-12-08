"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

import { findUser, getUserById } from "@/data/users";
import { clearSession, readSession, writeSession } from "@/lib/auth/session";
import type { Role, User } from "@/types";

type AuthContextValue = {
  user: User | null;
  isReady: boolean;
  login: (username: string, password: string) => User | null;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function subscribeHydration(): () => void {
  return () => {};
}

function getClientHydrated(): boolean {
  return true;
}

function getServerHydrated(): boolean {
  return false;
}

function readUserFromStorage(): User | null {
  const session = readSession();
  if (!session) {
    return null;
  }
  const found = getUserById(session.userId);
  if (!found) {
    clearSession();
    return null;
  }
  return found;
}

export function dashboardPathForRole(role: Role): string {
  return role === "manager" ? "/manager" : "/employee";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const isReady = useSyncExternalStore(
    subscribeHydration,
    getClientHydrated,
    getServerHydrated,
  );
  const [userOverride, setUserOverride] = useState<User | null | undefined>(undefined);

  const user = useMemo(() => {
    if (!isReady) {
      return null;
    }
    if (userOverride !== undefined) {
      return userOverride;
    }
    return readUserFromStorage();
  }, [isReady, userOverride]);

  const login = useCallback((username: string, password: string): User | null => {
    const found = findUser(username, password);
    if (!found) {
      return null;
    }
    writeSession(found.id);
    setUserOverride(found);
    return found;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUserOverride(null);
  }, []);

  const value = useMemo(
    () => ({ user, isReady, login, logout }),
    [user, isReady, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
