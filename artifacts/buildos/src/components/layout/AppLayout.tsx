import React from "react";
import { Link, useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/landing/CartDrawer";
import { 
  LayoutDashboard, 
  Briefcase, 
  Wrench, 
  ShoppingCart, 
  ClipboardList, 
  Users, 
  FileText, 
  Receipt,
  LogOut,
  Globe,
  FolderOpen,
  UserCog,
} from "lucide-react";
import { NotificationsBell } from "./NotificationsBell";
import { Button } from "@/components/ui/button";
import { roleLabel } from "@/lib/labels";
import { canAccess, type AppRoute } from "@/lib/permissions";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { lang, t, setLang } = useI18n();
  const { role, logout } = useAuth();
  const { totalCount, openCart } = useCart();
  const [location] = useLocation();

  const toggleLang = () => {
    setLang(lang === "ar" ? "en" : "ar");
  };

  const navItems = (
    [
      { href: "/app", label: t("dashboard"), icon: LayoutDashboard },
      { href: "/app/projects", label: t("projects"), icon: Briefcase },
      { href: "/app/services", label: t("services"), icon: Wrench },
      { href: "/app/store", label: t("store"), icon: ShoppingCart },
      { href: "/app/orders", label: t("orders"), icon: ClipboardList },
      { href: "/app/suppliers", label: t("suppliers"), icon: Users },
      { href: "/app/contracts", label: t("contracts"), icon: FileText },
      { href: "/app/invoices", label: t("invoices"), icon: Receipt },
      { href: "/app/blueprints", label: t("blueprints"), icon: FolderOpen },
      { href: "/app/users", label: t("usersManagement"), icon: UserCog },
    ] satisfies { href: AppRoute; label: string; icon: typeof LayoutDashboard }[]
  ).filter((item) => canAccess(role, item.href));

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-card border-e border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">{t("brandName")}</h1>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="w-full justify-start gap-2" onClick={toggleLang}>
              <Globe className="w-4 h-4" />
              {t("language")}
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={logout}>
              <LogOut className="w-4 h-4" />
              {t("logout")}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 shrink-0">
          <div className="font-medium text-muted-foreground">
            {t("role")}: {role ? roleLabel(role, lang) : "—"}
          </div>
          <div className="flex items-center gap-2">
            {canAccess(role, "/app/store") && (
              <Button
                variant="ghost"
                size="icon"
                onClick={openCart}
                className="relative"
                aria-label={t("store")}
              >
                <ShoppingCart className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center px-1">
                    {totalCount > 99 ? "99+" : totalCount}
                  </span>
                )}
              </Button>
            )}
            <NotificationsBell />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
      <CartDrawer />
    </div>
  );
}
