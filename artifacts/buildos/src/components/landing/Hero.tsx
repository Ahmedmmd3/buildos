import React from "react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Wrench, ShoppingCart, Sparkles } from "lucide-react";

export function Hero() {
  const { t, dir } = useI18n();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <section className="relative pt-24 pb-32 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img src={`${import.meta.env.BASE_URL}hero-bg.png`} alt="" className="w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background" />
      </div>

      <div className="container mx-auto px-6 relative z-10 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-sm text-muted-foreground mb-8">
          <Sparkles className="w-4 h-4 text-primary" />
          {t("instantPreview")} · {t("calcHeading")} · {t("assistantHeading")}
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight">
          {t("heroTitle")}
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          {t("heroSubtitle")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" className="h-13 px-7 text-base gap-2" onClick={() => scrollTo("services")}>
            <Wrench className="w-5 h-5" />
            {t("exploreServices")}
          </Button>
          <Button size="lg" variant="outline" className="h-13 px-7 text-base gap-2" onClick={() => scrollTo("store")}>
            <ShoppingCart className="w-5 h-5" />
            {t("browseProducts")}
          </Button>
          <Button size="lg" variant="outline" className="h-13 px-7 text-base gap-2" onClick={() => scrollTo("visualizer")}>
            <Sparkles className="w-5 h-5" />
            {t("tryAI")}
            <Arrow className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
