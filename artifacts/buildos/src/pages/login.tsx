import React from "react";
import { useLocation } from "wouter";
import { useAuth, Role } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const [, setLocation] = useLocation();
  const { setRole } = useAuth();
  const { t, lang, setLang } = useI18n();

  const handleLogin = (role: Role) => {
    setRole(role);
    setLocation("/app");
  };

  const roles: { id: Role; label: string; desc: string }[] = [
    { id: "client", label: "Client / Owner", desc: "View projects and approve invoices" },
    { id: "engineer", label: "Engineer", desc: "Manage service requests and designs" },
    { id: "contractor", label: "Contractor", desc: "Update task progress and order materials" },
    { id: "supplier", label: "Supplier", desc: "Manage marketplace inventory and fulfill orders" },
    { id: "admin", label: "System Admin", desc: "Full platform access" },
  ];

  return (
    <div className="min-h-screen bg-muted flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 end-4">
        <Button variant="outline" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
          {t("language")}
        </Button>
      </div>

      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">{t("brandName")}</h1>
          <p className="text-muted-foreground">Select a role to enter the demo</p>
        </div>

        <div className="grid gap-4">
          {roles.map((role) => (
            <Card key={role.id} className="cursor-pointer hover:border-primary transition-colors" onClick={() => handleLogin(role.id)}>
              <CardHeader className="p-4">
                <CardTitle className="text-lg">{role.label}</CardTitle>
                <CardDescription>{role.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
