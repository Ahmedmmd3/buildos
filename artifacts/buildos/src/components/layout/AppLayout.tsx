import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/landing/CartDrawer";
import { roleLabel } from "@/lib/labels";
import { canAccess, type AppRoute } from "@/lib/permissions";
import { NotificationsBell } from "./NotificationsBell";
import { Button } from "@/components/ui/button";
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
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/app",            icon: LayoutDashboard, labelKey: "dashboard"         },
  { href: "/app/projects",   icon: Briefcase,       labelKey: "projects"          },
  { href: "/app/services",   icon: Wrench,          labelKey: "services"          },
  { href: "/app/store",      icon: ShoppingCart,    labelKey: "store"             },
  { href: "/app/orders",     icon: ClipboardList,   labelKey: "orders"            },
  { href: "/app/suppliers",  icon: Users,           labelKey: "suppliers"         },
  { href: "/app/contracts",  icon: FileText,        labelKey: "contracts"         },
  { href: "/app/invoices",   icon: Receipt,         labelKey: "invoices"          },
  { href: "/app/blueprints", icon: FolderOpen,      labelKey: "blueprints"        },
  { href: "/app/users",      icon: UserCog,         labelKey: "usersManagement"   },
] satisfies { href: AppRoute; icon: typeof LayoutDashboard; labelKey: string }[];

const ROLE_COLORS: Record<string, string> = {
  admin:      "bg-primary/15 text-primary border-primary/25",
  client:     "bg-blue-500/15 text-blue-400 border-blue-500/25",
  engineer:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  contractor: "bg-orange-400/15 text-orange-300 border-orange-400/25",
  supplier:   "bg-violet-500/15 text-violet-400 border-violet-500/25",
};

function UserAvatar({ name, role }: { name: string; role: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const colorClass = ROLE_COLORS[role] ?? "bg-muted text-muted-foreground border-border";
  return (
    <div className={`w-8 h-8 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${colorClass}`}>
      {initials || "?"}
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { lang, t, setLang, dir } = useI18n();
  const { role, user, logout } = useAuth();
  const { totalCount, openCart } = useCart();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* Detect xl breakpoint */
  const [isXl, setIsXl] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsXl(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsXl(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const hiddenX = dir === "rtl" ? "100%" : "-100%";
  const shouldShow = sidebarOpen || isXl;

  const filteredNav = NAV_ITEMS.filter((item) => canAccess(role, item.href));

  const isActive = (href: string) =>
    href === "/app" ? location === "/app" : location.startsWith(href);

  return (
    <div className="min-h-screen bg-background flex">
      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-4 bg-[hsl(222_47%_7%)] border-b border-border">
        <Link href="/app" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-primary-foreground">
              <path d="M10 2 L18 7 L18 13 L10 18 L2 13 L2 7 Z" fillOpacity="0.3" />
              <path d="M10 5 L15 8 L15 12 L10 15 L5 12 L5 8 Z" />
            </svg>
          </div>
          <span className="font-bold text-foreground text-sm">{t("brandName")}</span>
        </Link>
        <div className="flex items-center gap-1">
          {canAccess(role, "/app/store") && (
            <button className="relative p-2 text-muted-foreground hover:text-foreground" onClick={openCart}>
              <ShoppingCart className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute top-0.5 end-0.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                  {totalCount > 9 ? "9+" : totalCount}
                </span>
              )}
            </button>
          )}
          <NotificationsBell />
          <button
            className="p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* ── Mobile backdrop ── */}
      <AnimatePresence>
        {sidebarOpen && !isXl && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <motion.aside
        className="fixed top-0 bottom-0 start-0 z-50 w-64 flex flex-col bg-[hsl(222_47%_7%)] border-e border-border"
        initial={{ x: hiddenX }}
        animate={{ x: shouldShow ? 0 : hiddenX }}
        transition={{ type: "spring", damping: 28, stiffness: 280, mass: 0.8 }}
      >
        {/* Logo + user block */}
        <div className="px-4 pt-5 pb-4 shrink-0 border-b border-border space-y-4">
          {/* Brand */}
          <Link href="/app" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-primary-foreground">
                <path d="M10 2 L18 7 L18 13 L10 18 L2 13 L2 7 Z" fillOpacity="0.3" />
                <path d="M10 5 L15 8 L15 12 L10 15 L5 12 L5 8 Z" />
              </svg>
            </div>
            <div>
              <div className="text-base font-bold text-foreground leading-none">{t("brandName")}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{t("brandTagline")}</div>
            </div>
          </Link>

          {/* User info */}
          {user && (
            <div className="flex items-center gap-3 px-1">
              <UserAvatar name={user.name} role={role ?? "client"} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className={`text-[11px] font-medium inline-block px-1.5 py-0.5 rounded border mt-0.5 ${ROLE_COLORS[role ?? "client"] ?? "text-muted-foreground"}`}>
                  {role ? roleLabel(role, lang) : "—"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {filteredNav.map((item, i) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: dir === "rtl" ? 10 : -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.02 + i * 0.03, duration: 0.25 }}
              >
                <Link
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                    transition-all duration-150 group relative
                    ${active
                      ? "bg-primary/15 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                    }
                  `}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg bg-primary/15 border border-primary/20"
                      transition={{ type: "spring", damping: 30, stiffness: 400 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 shrink-0 relative z-10 ${active ? "text-primary" : "group-hover:text-foreground"}`} />
                  <span className="relative z-10 flex-1">{t(item.labelKey as any)}</span>
                  {active && <ChevronRight className="w-3.5 h-3.5 relative z-10 text-primary shrink-0" />}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="px-4 py-4 border-t border-border shrink-0 space-y-2">
          {/* Language toggle */}
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>{lang === "ar" ? "English" : "العربية"}</span>
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t("logout")}</span>
          </button>
        </div>
      </motion.aside>

      {/* ── Main content ── */}
      <div className="flex-1 md:ms-64 min-w-0 flex flex-col">
        {/* Mobile spacer */}
        <div className="h-14 md:h-0 shrink-0" />

        {/* Top header bar */}
        <header className="hidden md:flex h-14 bg-[hsl(222_47%_7%)] border-b border-border items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="text-foreground font-medium">{t("brandName")}</span>
            <span className="opacity-40">/</span>
            <span>{t(filteredNav.find((n) => isActive(n.href))?.labelKey as any ?? "dashboard")}</span>
          </div>
          <div className="flex items-center gap-2">
            {canAccess(role, "/app/store") && (
              <Button
                variant="ghost"
                size="icon"
                onClick={openCart}
                className="relative text-muted-foreground hover:text-foreground"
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

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-background">
          {children}
        </main>
      </div>

      <CartDrawer />
    </div>
  );
}
