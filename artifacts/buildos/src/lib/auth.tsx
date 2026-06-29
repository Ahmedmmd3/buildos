import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getCurrentUser, logout as logoutRequest, setUnauthorizedHandler } from "@workspace/api-client-react";

export type Role = "client" | "engineer" | "contractor" | "supplier" | "admin" | null;

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Exclude<Role, null>;
}

interface AuthContextType {
  user: AuthUser | null;
  role: Role;
  login: (user: AuthUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "buildos_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    try {
      return JSON.parse(saved) as AuthUser;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  // The httpOnly session cookie is the source of truth. Validate it on mount
  // and reconcile local state with the server.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = await getCurrentUser();
        if (!active) return;
        setUser({
          id: current.id,
          name: current.name,
          email: current.email,
          role: current.role as Exclude<Role, null>,
        });
      } catch {
        if (!active) return;
        setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Any component that receives a 401 can dispatch this event to trigger a
  // coordinated sign-out. This prevents double error states where both an
  // in-component error and a page-level session-expiry alert fire together.
  useEffect(() => {
    const handleSessionExpired = () => {
      // Capture where the user is right now so login can redirect them back.
      // We use the string key directly (same value as GATE_RETURN_KEY in
      // gate.tsx) to avoid a circular import — gate.tsx imports from here.
      const currentPath =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      if (currentPath && currentPath !== "/login") {
        localStorage.setItem("gate_returnTo", currentPath);
      }
      setUser(null);
      void logoutRequest().catch(() => undefined);
    };
    window.addEventListener("buildos:session-expired", handleSessionExpired);
    return () => {
      window.removeEventListener("buildos:session-expired", handleSessionExpired);
    };
  }, []);

  // Wire the generated API client's built-in 401 hook so that requests made
  // through React Query hooks (useUpdateProject, useListOrders, etc.) also
  // trigger the global session-expiry flow instead of silently failing.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      window.dispatchEvent(new CustomEvent("buildos:session-expired", { bubbles: true }));
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = (u: AuthUser) => setUser(u);

  const logout = () => {
    setUser(null);
    void logoutRequest().catch(() => undefined);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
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
