import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth, Role } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { roleLabel } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Globe } from "lucide-react";

const ROLE_DESC: Record<string, { en: string; ar: string }> = {
  client: { en: "View projects and approve invoices", ar: "متابعة المشاريع واعتماد الفواتير" },
  engineer: { en: "Manage service requests and designs", ar: "إدارة طلبات الخدمات والتصاميم" },
  contractor: { en: "Update task progress and order materials", ar: "تحديث المهام وطلب المواد" },
  supplier: { en: "Manage marketplace inventory and fulfill orders", ar: "إدارة المخزون وتنفيذ الطلبات" },
  admin: { en: "Full platform access", ar: "صلاحية وصول كاملة للمنصة" },
};

export default function Login() {
  const [, setLocation] = useLocation();
  const { setRole } = useAuth();
  const { t, lang, dir, setLang } = useI18n();
  const Back = dir === "rtl" ? ArrowRight : ArrowLeft;

  const handleLogin = (role: Role) => {
    setRole(role);
    setLocation("/app");
  };

  const roles: Role[] = ["client", "engineer", "contractor", "supplier", "admin"];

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

      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">{t("brandName")}</h1>
          <p className="text-muted-foreground">{t("login")}</p>
        </div>

        <div className="grid gap-4">
          {roles.map((role) => (
            <Card key={role} className="cursor-pointer hover:border-primary transition-colors" onClick={() => handleLogin(role)}>
              <CardHeader className="p-4">
                <CardTitle className="text-lg">{roleLabel(role!, lang)}</CardTitle>
                <CardDescription>{lang === "ar" ? ROLE_DESC[role!].ar : ROLE_DESC[role!].en}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
