import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";

export const GATE_RETURN_KEY = "gate_returnTo";
export const GATE_PENDING_KEY = "gate_pendingKey";

export function useGate() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();

  return (action?: () => void, returnTo?: string, pendingKey?: string) => {
    if (isLoading) return false;

    if (isAuthenticated) {
      action?.();
      return true;
    }

    const target =
      returnTo ??
      (window.location.pathname +
        window.location.search +
        window.location.hash);
    localStorage.setItem(GATE_RETURN_KEY, target);
    if (pendingKey) {
      localStorage.setItem(GATE_PENDING_KEY, pendingKey);
    } else {
      localStorage.removeItem(GATE_PENDING_KEY);
    }

    toast({
      title: t("loginRequiredTitle"),
      description: t("loginRequiredDesc"),
    });
    setLocation("/login");
    return false;
  };
}
