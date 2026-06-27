import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Globe, ShoppingCart, Menu, X } from "lucide-react";
import { AnimatePresence } from "framer-motion";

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
    const onScroll = () => setScrolled(window.scrollY > 16);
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
        className={`sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border transition-shadow ${
          scrolled ? "shadow-sm" : ""
        }`}
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <motion.div
            className="text-2xl font-bold text-primary shrink-0 cursor-pointer"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            {t("brandName")}
          </motion.div>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-0.5">
            {NAV_SECTIONS.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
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
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            {/* Language toggle */}
            <Button
              variant="outline"
              size="sm"
              className="gap-2 hidden sm:flex"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            >
              <Globe className="w-4 h-4" />
              {t("language")}
            </Button>

            {/* Cart */}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                className="relative gap-2"
                onClick={openCart}
                aria-label={t("cartTitle")}
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">{t("cartTitle")}</span>
                {totalCount > 0 && (
                  <motion.span
                    key={totalCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -end-2 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center"
                  >
                    {totalCount > 99 ? "99+" : totalCount}
                  </motion.span>
                )}
              </Button>
            </motion.div>

            {/* Auth */}
            <Link href="/login">
              <Button variant="ghost" size="sm" className="hidden sm:flex">{t("login")}</Button>
            </Link>
            <Link href="/login">
              <Button size="sm">{t("getStarted")}</Button>
            </Link>

            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden"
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
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border shadow-lg xl:hidden"
          >
            <div className="container mx-auto px-6 py-4 flex flex-col gap-1">
              {NAV_SECTIONS.map((s) => (
                <Button
                  key={s.id}
                  variant="ghost"
                  className="justify-start text-base"
                  onClick={() => scrollTo(s.id)}
                >
                  {t(s.labelKey as any)}
                </Button>
              ))}
              <div className="border-t border-border mt-2 pt-2 flex flex-col gap-1">
                <Button
                  variant="ghost"
                  className="justify-start gap-2"
                  onClick={() => { setLang(lang === "ar" ? "en" : "ar"); setMobileOpen(false); }}
                >
                  <Globe className="w-4 h-4" />
                  {t("language")}
                </Button>
                <Link href="/login">
                  <Button className="w-full mt-1">{t("getStarted")}</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
