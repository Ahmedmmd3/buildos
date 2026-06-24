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
import { ArrowLeft, ArrowRight, Globe, Loader2 } from "lucide-react";

const DEMO_ACCOUNTS: { email: string; role: "client" | "engineer" | "contractor" | "supplier" | "admin" }[] = [
  { email: "client@buildos.sa", role: "client" },
  { email: "engineer@buildos.sa", role: "engineer" },
  { email: "contractor@buildos.sa", role: "contractor" },
  { email: "supplier@buildos.sa", role: "supplier" },
  { email: "admin@buildos.sa", role: "admin" },
];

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
        role: user.role as "client" | "engineer" | "contractor" | "supplier" | "admin",
      });
      toast({ title: t("welcomeBack"), description: user.name });
      setLocation("/app");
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
      <div className="absolute top-4 start-4">
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <Back className="w-4 h-4" />
            {t("brandName")}
          </Button>
        </Link>
      </div>
      <div className="absolute top-4 end-4">
        <Button variant="outline" className="gap-2" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
          <Globe className="w-4 h-4" />
          {t("language")}
        </Button>
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">{t("brandName")}</h1>
          <p className="text-muted-foreground">{t("loginSubtitle")}</p>
        </div>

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
                />
              </div>
              <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {loginMutation.isPending ? t("signingIn") : t("signInButton")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("demoAccounts")}</CardTitle>
            <CardDescription>{t("demoAccountsHint")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc.email)}
                className="flex items-center justify-between rounded-md border p-3 text-start transition-colors hover:border-primary hover:bg-accent"
              >
                <span className="font-medium">{roleLabel(acc.role, lang)}</span>
                <span className="text-sm text-muted-foreground" dir="ltr">{acc.email}</span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
