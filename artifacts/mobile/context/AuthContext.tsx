import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthTokenGetter, setBaseUrl, setUnauthorizedHandler } from "@workspace/api-client-react";
import { router } from "expo-router";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Alert } from "react-native";

import { registerForPushNotificationsAsync } from "@/hooks/usePushNotifications";

const TOKEN_KEY = "buildos_token";
const USER_KEY = "buildos_user";

export type AppRole = "client" | "engineer" | "contractor" | "supplier" | "admin";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: AppRole;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

let storedToken: string | null = null;

setAuthTokenGetter(() => storedToken);

async function uploadPushToken(token: string, authToken: string): Promise<void> {
  try {
    const base = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
    await fetch(`${base}/api/users/push-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ pushToken: token }),
    });
  } catch {
    // Non-critical — ignore failures
  }
}

async function registerPushToken(authToken: string): Promise<void> {
  const pushToken = await registerForPushNotificationsAsync();
  if (pushToken) {
    await uploadPushToken(pushToken, authToken);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logoutRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logoutRef.current().catch(() => {});
      Alert.alert(
        "Session expired",
        "Your session has expired. Please sign in again.",
        [{ text: "OK" }],
      );
      router.replace("/login");
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          storedToken = savedToken;
          setToken(savedToken);
          setUser(JSON.parse(savedUser) as AuthUser);
          void registerPushToken(savedToken);
        }
      } catch {
        // ignore storage errors
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const base = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
    const res = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      throw new Error(data.error ?? "Login failed");
    }
    const data = (await res.json()) as AuthUser & { token: string };
    const { token: newToken, ...userData } = data;
    storedToken = newToken;
    setToken(newToken);
    setUser(userData);
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, newToken),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(userData)),
    ]);
    void registerPushToken(newToken);
  }, []);

  const logout = useCallback(async () => {
    storedToken = null;
    setToken(null);
    setUser(null);
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
  }, []);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
