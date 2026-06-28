import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Globe, ShoppingCart, Menu, X } from "lucide-react";

const NAV_SECTIONS = [
  { id: "services",    labelKey: "services" },
  { id: "store",       labelKey: "store" },
  { id: "visualizer",  labelKey: "instantPreview" },
  { id: "projects",    labelKey: "projects" },
  { id: "suppliers",   labelKey: "suppliers" },
  { id: "calculator",  labelKey: "calcHeading" },
  { id: "assistant",   labelKey: "assistantHeading" },
] as const;

export function PublicHeader() {
  const { t, lang, setLang } = useI18n();
  const { totalCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMobileOpen(false);
  };

  return (
    <>
      <motion.header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-card/90 backdrop-blur-xl border-b border-border shadow-sm"
            : "bg-transparent border-b border-transparent"
        }`}
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container mx-auto px-6 h-16 flex items-center justify-between gap-4">

          {/* Brand — logo mark + wordmark */}
          <motion.button
            className="flex items-center gap-2.5 shrink-0"
            whileHover={{ opacity: 0.8 }}
            transition={{ duration: 0.15 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            {/* Geometric mark */}
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shrink-0">
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-primary-foreground">
                <path d="M10 2 L18 7 L18 13 L10 18 L2 13 L2 7 Z" fillOpacity="0.3" />
                <path d="M10 5 L15 8 L15 12 L10 15 L5 12 L5 8 Z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-foreground tracking-tight">
              {t("brandName")}
            </span>
          </motion.button>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-0.5 flex-1 justify-center">
            {NAV_SECTIONS.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.04, duration: 0.38 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-lg text-sm"
                  onClick={() => scrollTo(s.id)}
                >
                  {t(s.labelKey as any)}
                </Button>
              </motion.div>
            ))}
          </nav>

          {/* Right actions */}
          <motion.div
            className="flex items-center gap-2 shrink-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.4 }}
          >
            {/* Language toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 hidden sm:flex text-muted-foreground hover:text-foreground rounded-lg"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            >
              <Globe className="w-4 h-4" />
              <span className="text-xs">{lang === "ar" ? "EN" : "ع"}</span>
            </Button>

            {/* Cart */}
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                className="relative rounded-lg text-muted-foreground hover:text-foreground"
                onClick={openCart}
                aria-label={t("cartTitle")}
              >
                <ShoppingCart className="w-4 h-4" />
                {totalCount > 0 && (
                  <motion.span
                    key={totalCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-1.5 -end-1.5 w-4.5 h-4.5 rounded-full bg-accent text-accent-foreground text-[9px] font-bold flex items-center justify-center"
                  >
                    {totalCount > 9 ? "9+" : totalCount}
                  </motion.span>
                )}
              </Button>
            </motion.div>

            {/* Login */}
            <Link href="/login">
              <Button variant="ghost" size="sm" className="hidden sm:flex text-muted-foreground hover:text-foreground rounded-lg">
                {t("login")}
              </Button>
            </Link>

            {/* Get started — primary CTA */}
            <Link href="/login">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button size="sm" className="rounded-lg px-4 font-medium shadow-sm">
                  {t("getStarted")}
                </Button>
              </motion.div>
            </Link>

            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden rounded-lg"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </motion.div>
        </div>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 z-40 bg-card/98 backdrop-blur-xl border-b border-border shadow-xl xl:hidden"
          >
            <div className="container mx-auto px-6 py-4 flex flex-col gap-1">
              {NAV_SECTIONS.map((s) => (
                <Button
                  key={s.id}
                  variant="ghost"
                  className="justify-start text-base text-muted-foreground hover:text-foreground rounded-lg"
                  onClick={() => scrollTo(s.id)}
                >
                  {t(s.labelKey as any)}
                </Button>
              ))}
              <div className="border-t border-border mt-3 pt-3 flex flex-col gap-2">
                <Button
                  variant="ghost"
                  className="justify-start gap-2 text-muted-foreground rounded-lg"
                  onClick={() => { setLang(lang === "ar" ? "en" : "ar"); setMobileOpen(false); }}
                >
                  <Globe className="w-4 h-4" />
                  {lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
                </Button>
                <Link href="/login">
                  <Button className="w-full rounded-lg">{t("getStarted")}</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
