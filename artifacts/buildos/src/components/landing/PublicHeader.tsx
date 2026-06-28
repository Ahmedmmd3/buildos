import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Home,
  Wrench,
  ShoppingBag,
  FolderOpen,
  Sparkles,
  Calculator,
  Truck,
  BarChart3,
  Globe,
  ShoppingCart,
  Search,
  Menu,
  X,
  LogIn,
  UserPlus,
  Phone,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "hero",       icon: Home,        labelKey: "navHome" },
  { id: "services",   icon: Wrench,      labelKey: "navEngineering" },
  { id: "store",      icon: ShoppingBag, labelKey: "navStore" },
  { id: "projects",   icon: FolderOpen,  labelKey: "navProjects" },
  { id: "visualizer", icon: Sparkles,    labelKey: "instantPreview" },
  { id: "calculator", icon: Calculator,  labelKey: "calcHeading" },
  { id: "suppliers",  icon: Truck,       labelKey: "suppliers" },
  { id: "assistant",  icon: BarChart3,   labelKey: "assistantHeading" },
] as const;

interface PublicHeaderProps {
  sidebarOpen?: boolean;
  setSidebarOpen?: (v: boolean) => void;
}

export function PublicHeader({ sidebarOpen = false, setSidebarOpen = () => {} }: PublicHeaderProps) {
  const { t, lang, dir, setLang } = useI18n();
  const { totalCount, openCart } = useCart();
  const [search, setSearch] = useState("");

  /* Detect xl breakpoint (≥1280 px) reactively */
  const [isXl, setIsXl] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1280 : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    setIsXl(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsXl(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  /* Compute sidebar hidden-state x offset (direction-aware) */
  const hiddenX = dir === "rtl" ? "100%" : "-100%";
  const shouldShow = sidebarOpen || isXl;

  const scrollTo = (id: string) => {
    if (id === "hero") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* ── Mobile top bar (< xl) ── */}
      <div className="xl:hidden fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-4 bg-[hsl(222_47%_7%)] border-b border-border">
        <button
          className="flex items-center gap-2"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-primary-foreground">
              <path d="M10 2 L18 7 L18 13 L10 18 L2 13 L2 7 Z" fillOpacity="0.3" />
              <path d="M10 5 L15 8 L15 12 L10 15 L5 12 L5 8 Z" />
            </svg>
          </div>
          <span className="font-bold text-foreground text-sm">{t("brandName")}</span>
        </button>
        <div className="flex items-center gap-2">
          <button className="relative p-2 text-muted-foreground hover:text-foreground" onClick={openCart}>
            <ShoppingCart className="w-5 h-5" />
            {totalCount > 0 && (
              <span className="absolute top-0.5 end-0.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                {totalCount > 9 ? "9+" : totalCount}
              </span>
            )}
          </button>
          <button
            className="p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* ── Mobile backdrop overlay ── */}
      <AnimatePresence>
        {sidebarOpen && !isXl && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm xl:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <motion.aside
        className="fixed top-0 bottom-0 start-0 z-50 w-60 flex flex-col bg-[hsl(222_47%_7%)] border-e border-border"
        initial={{ x: hiddenX }}
        animate={{ x: shouldShow ? 0 : hiddenX }}
        transition={{ type: "spring", damping: 28, stiffness: 280, mass: 0.8 }}
      >
        {/* Logo */}
        <div className="px-5 pt-6 pb-4 shrink-0">
          <button
            className="flex items-center gap-2.5 w-full"
            onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); setSidebarOpen(false); }}
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-primary-foreground">
                <path d="M10 2 L18 7 L18 13 L10 18 L2 13 L2 7 Z" fillOpacity="0.3" />
                <path d="M10 5 L15 8 L15 12 L10 15 L5 12 L5 8 Z" />
              </svg>
            </div>
            <div className="text-start">
              <div className="text-base font-bold text-foreground leading-none">{t("brandName")}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{t("brandTagline")}</div>
            </div>
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pb-4 shrink-0">
          <div className="relative">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="ps-8 h-8 text-xs bg-secondary/60 border-border/60 focus:border-primary/50"
            />
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 pb-4">
          {NAV_ITEMS.map((item, i) => {
            const isActive = item.id === "hero";
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: dir === "rtl" ? 12 : -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.04, duration: 0.3 }}
                onClick={() => { scrollTo(item.id); setSidebarOpen(false); }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                  transition-all duration-150 text-start group
                  ${isActive
                    ? "bg-primary/15 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }
                `}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : "group-hover:text-foreground"}`} />
                <span>{t(item.labelKey as any)}</span>
                {isActive && (
                  <span className="ms-auto w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="px-4 pb-5 pt-3 border-t border-border shrink-0 space-y-2">
          {/* Language + Cart */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === "ar" ? "English" : "العربية"}
            </button>
            <button
              onClick={openCart}
              className="relative flex items-center justify-center w-8 h-8 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                  {totalCount > 9 ? "9+" : totalCount}
                </span>
              )}
            </button>
          </div>

          {/* Login */}
          <Link href="/login">
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
            >
              <LogIn className="w-3.5 h-3.5" />
              {t("login")}
            </Button>
          </Link>

          {/* Register */}
          <Link href="/login">
            <Button size="sm" className="w-full gap-2 shadow-md shadow-primary/20">
              <UserPlus className="w-3.5 h-3.5" />
              {t("getStarted")}
            </Button>
          </Link>

          {/* Contact */}
          <button
            onClick={() => { scrollTo("assistant"); setSidebarOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            {t("contactUs")}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
