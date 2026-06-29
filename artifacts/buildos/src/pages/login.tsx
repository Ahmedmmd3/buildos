import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { roleLabel } from "@/lib/labels";
import { useLogin } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Globe, Loader2, Building2, HardHat, User, Truck, ShieldCheck } from "lucide-react";
import { GATE_RETURN_KEY } from "@/lib/gate";
import { ROLE_ACCESS, type AppRoute } from "@/lib/permissions";

type DemoRole = "client" | "engineer" | "contractor" | "supplier" | "admin";

const DEMO_ACCOUNTS: { email: string; role: DemoRole; descKey: string }[] = [
  { email: "client@buildos.sa",     role: "client",     descKey: "roleDescClient" },
  { email: "engineer@buildos.sa",   role: "engineer",   descKey: "roleDescEngineer" },
  { email: "contractor@buildos.sa", role: "contractor", descKey: "roleDescContractor" },
  { email: "supplier@buildos.sa",   role: "supplier",   descKey: "roleDescSupplier" },
  { email: "admin@buildos.sa",      role: "admin",      descKey: "roleDescAdmin" },
];

const ROLE_ICONS: Record<DemoRole, React.ComponentType<{ className?: string }>> = {
  client:     User,
  engineer:   HardHat,
  contractor: Building2,
  supplier:   Truck,
  admin:      ShieldCheck,
};

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { t, lang, dir, setLang } = useI18n();
  const { toast } = useToast();
  const Back = dir === "rtl" ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await loginMutation.mutateAsync({ data: { email, password } });
      login({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as DemoRole,
      });
      toast({ title: t("welcomeBack"), description: user.name });

      const returnTo = localStorage.getItem(GATE_RETURN_KEY);
      localStorage.removeItem(GATE_RETURN_KEY);

      const role = user.role as DemoRole;
      const allowedRoutes = ROLE_ACCESS[role] as AppRoute[];
      const isAllowed =
        returnTo != null &&
        allowedRoutes.some((r) => returnTo === r || returnTo.startsWith(r + "/") || returnTo.startsWith(r + "?"));

      if (returnTo && !isAllowed) {
        toast({
          title: t("redirectedFromForbidden"),
          description: t("redirectedFromForbiddenDesc"),
          variant: "destructive",
        });
      }

      setLocation(returnTo && isAllowed ? returnTo : "/app");
    } catch {
      toast({ title: t("invalidCredentials"), variant: "destructive" });
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("demo1234");
  };

  return (
    <div className="min-h-screen bg-muted flex flex-col items-center justify-center p-4">
      {/* Back to home */}
      <div className="absolute top-4 start-4">
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <Back className="w-4 h-4" />
            {t("brandName")}
          </Button>
        </Link>
      </div>
      {/* Language toggle */}
      <div className="absolute top-4 end-4">
        <Button variant="outline" className="gap-2" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
          <Globe className="w-4 h-4" />
          {t("language")}
        </Button>
      </div>

      <div className="w-full max-w-md space-y-5">
        {/* Brand header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">{t("brandName")}</h1>
          <p className="text-muted-foreground text-sm">{t("loginSubtitle")}</p>
        </div>

        {/* Login form */}
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("emailLabel")}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t("passwordLabel")}</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  dir="ltr"
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={loginMutation.isPending}>
                {loginMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {loginMutation.isPending ? t("signingIn") : t("signInButton")}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo accounts */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("demoAccounts")}</CardTitle>
            <CardDescription className="text-xs">{t("demoAccountsHint")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = ROLE_ICONS[acc.role];
              const isSelected = email === acc.email;
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-start transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "hover:border-primary/50 hover:bg-accent"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm">{roleLabel(acc.role, lang)}</span>
                      <span className="text-xs text-muted-foreground shrink-0" dir="ltr">{acc.email}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                      {t(acc.descKey as any)}
                    </p>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
