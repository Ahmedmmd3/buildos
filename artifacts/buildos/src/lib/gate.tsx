import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";

export function useGate() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();

  return (action?: () => void) => {
    // Still validating session — don't redirect yet
    if (isLoading) return false;

    if (isAuthenticated) {
      action?.();
      return true;
    }

    toast({
      title: t("loginRequiredTitle"),
      description: t("loginRequiredDesc"),
    });
    setLocation("/login");
    return false;
  };
}
