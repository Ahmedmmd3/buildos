import React from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

const sections = [
  { id: "services", key: "services" },
  { id: "store", key: "store" },
  { id: "projects", key: "projects" },
  { id: "calculator", key: "calcHeading" },
] as const;

export function PublicHeader() {
  const { t, lang, setLang } = useI18n();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.header
      className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="container mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <motion.div
          className="text-2xl font-bold text-primary shrink-0"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          {t("brandName")}
        </motion.div>

        <nav className="hidden lg:flex items-center gap-1">
          {sections.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => scrollTo(s.id)}
              >
                {t(s.key as any)}
              </Button>
            </motion.div>
          ))}
        </nav>

        <motion.div
          className="flex items-center gap-2 shrink-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
            <Globe className="w-4 h-4" />
            {t("language")}
          </Button>
          <Link href="/login">
            <Button variant="ghost" size="sm">{t("login")}</Button>
          </Link>
          <Link href="/login">
            <Button size="sm">{t("getStarted")}</Button>
          </Link>
        </motion.div>
      </div>
    </motion.header>
  );
}
