import React from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Wrench, ShoppingCart, Bot } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const badgeVariant = {
  hidden: { opacity: 0, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.55, ease } },
};

export function Hero() {
  const { t, dir } = useI18n();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <section className="relative pt-24 pb-32 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}hero-bg.png`}
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background" />
      </div>

      {/* Animated blobs */}
      <motion.div
        className="absolute top-20 start-1/4 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-10 end-1/4 w-56 h-56 rounded-full bg-primary/8 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      <motion.div
        className="container mx-auto px-6 relative z-10 text-center max-w-4xl"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={badgeVariant}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-sm text-muted-foreground mb-8"
        >
          <motion.span
            className="w-2 h-2 rounded-full bg-primary"
            animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {t("instantPreview")} · {t("calcHeading")} · {t("assistantHeading")}
        </motion.div>

        <motion.h1
          variants={item}
          className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight"
        >
          {t("heroTitle")}
        </motion.h1>

        <motion.p
          variants={item}
          className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
        >
          {t("heroSubtitle")}
        </motion.p>

        {/* 3 CTAs */}
        <motion.div
          variants={item}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Button
              size="lg"
              className="h-13 px-7 text-base gap-2"
              onClick={() => scrollTo("services")}
            >
              <Wrench className="w-5 h-5" />
              {t("exploreServices")}
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Button
              size="lg"
              variant="outline"
              className="h-13 px-7 text-base gap-2"
              onClick={() => scrollTo("store")}
            >
              <ShoppingCart className="w-5 h-5" />
              {t("browseProducts")}
              <Arrow className="w-4 h-4" />
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Button
              size="lg"
              variant="ghost"
              className="h-13 px-7 text-base gap-2 border border-border"
              onClick={() => scrollTo("assistant")}
            >
              <Bot className="w-5 h-5 text-primary" />
              {t("tryAI")}
            </Button>
          </motion.div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          variants={item}
          className="mt-14 grid grid-cols-3 gap-6 max-w-lg mx-auto"
        >
          {[
            { value: "٢٠٠+", en: "200+", label: t("activeProjects") },
            { value: "٥٠+", en: "50+", label: t("suppliers") },
            { value: "٩٨٪", en: "98%", label: t("completionRate") },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-bold text-primary" dir="ltr">{s.en}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
