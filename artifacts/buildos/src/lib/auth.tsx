import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Role = "client" | "engineer" | "contractor" | "supplier" | "admin" | null;

interface AuthContextType {
  role: Role;
  setRole: (role: Role) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => {
    const saved = localStorage.getItem("buildos_role");
    return (saved as Role) || null;
  });

  useEffect(() => {
    if (role) {
      localStorage.setItem("buildos_role", role);
    } else {
      localStorage.removeItem("buildos_role");
    }
  }, [role]);

  const logout = () => setRoleState(null);

  return (
    <AuthContext.Provider value={{ role, setRole: setRoleState, logout, isAuthenticated: !!role }}>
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
