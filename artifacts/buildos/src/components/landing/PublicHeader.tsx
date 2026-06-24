import React from "react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

const sections = [
  { id: "services", key: "services" },
  { id: "store", key: "store" },
  { id: "visualizer", key: "tryAI" },
  { id: "projects", key: "projects" },
  { id: "calculator", key: "calcHeading" },
] as const;

export function PublicHeader() {
  const { t, lang, setLang } = useI18n();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <div className="text-2xl font-bold text-primary shrink-0">{t("brandName")}</div>

        <nav className="hidden lg:flex items-center gap-1">
          {sections.map((s) => (
            <Button
              key={s.id}
              variant="ghost"
              size="sm"
              onClick={() => scrollTo(s.id)}
            >
              {t(s.key as any)}
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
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
        </div>
      </div>
    </header>
  );
}
