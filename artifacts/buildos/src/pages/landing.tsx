import React from "react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="container mx-auto px-6 h-20 flex items-center justify-between">
        <div className="text-2xl font-bold text-primary">{t("brandName")}</div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">{t("login")}</Button>
          </Link>
          <Link href="/login">
            <Button>{t("getStarted")}</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative pt-32 pb-40 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="/hero-bg.png" 
              alt="Construction Site" 
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background" />
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center max-w-4xl">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-8 leading-tight">
              {t("heroTitle")}
            </h1>
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
              {t("heroSubtitle")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/login">
                <Button size="lg" className="h-14 px-8 text-lg">{t("getStarted")}</Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg">{t("watchDemo")}</Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
