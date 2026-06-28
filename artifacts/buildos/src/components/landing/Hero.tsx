import React from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Wrench, ShoppingCart, Bot, Users, CheckCircle2, Star, Award } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};

export function Hero() {
  const { t, lang } = useI18n();

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const headlineLines = lang === "ar"
    ? [
        "منصة البناء الذكية الأولى",
        "للخدمات الهندسية والتوريدات",
        "وإدارة المشاريع بالذكاء الاصطناعي",
      ]
    : [
        "The #1 Smart Platform",
        "for Engineering, Supplies",
        "& AI-Powered Project Management",
      ];

  const kpiItems = [
    { icon: Award,        value: lang === "ar" ? "+٢٬٤٥٨" : "2,458+",  label: lang === "ar" ? "مشروع مكتمل"  : "Projects done" },
    { icon: Users,        value: lang === "ar" ? "+١٬٢٤٥" : "1,245+",  label: lang === "ar" ? "مهندس وموّلق" : "Engineers" },
    { icon: CheckCircle2, value: lang === "ar" ? "+٢٬٣٩٢" : "2,392+",  label: lang === "ar" ? "مورد موثوق"  : "Verified suppliers" },
    { icon: Star,         value: lang === "ar" ? "%٩٨"   : "98%",     label: lang === "ar" ? "رضا العملاء"  : "Client satisfaction" },
  ];

  return (
    <section id="hero" className="relative min-h-screen flex flex-col overflow-hidden">
      {/* ── Background: construction photo ── */}
      <div className="absolute inset-0">
        <img
          src={`${import.meta.env.BASE_URL}showcase/villa.png`}
          alt=""
          className="w-full h-full object-cover"
          aria-hidden
        />
        {/* Gradient overlays for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(222_47%_6%/0.97)] via-[hsl(222_47%_6%/0.80)] to-[hsl(222_47%_6%/0.30)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(222_47%_6%/0.20)] via-transparent to-[hsl(222_47%_6%/0.85)]" />
      </div>

      {/* ── Text content ── */}
      <div className="relative flex-1 flex flex-col justify-center px-8 xl:px-12 py-24 max-w-3xl">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-7"
        >
          {/* Pill badge */}
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-sm text-primary font-medium backdrop-blur-sm">
              <motion.span
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {lang === "ar" ? "منصة بناء احترافية • ثنائية اللغة" : "Professional · Bilingual Construction Platform"}
            </span>
          </motion.div>

          {/* Headline */}
          <motion.div variants={item} className="space-y-1">
            {headlineLines.map((line, i) => (
              <h1
                key={i}
                className={`leading-[1.2] tracking-tight text-white ${
                  i === 0
                    ? "text-4xl md:text-5xl xl:text-6xl font-bold"
                    : i === 1
                    ? "text-3xl md:text-4xl xl:text-5xl font-semibold text-white/90"
                    : "text-2xl md:text-3xl xl:text-4xl font-medium text-white/75"
                }`}
              >
                {line}
              </h1>
            ))}
          </motion.div>

          {/* Subtitle */}
          <motion.p variants={item} className="text-base md:text-lg text-white/65 max-w-lg leading-relaxed">
            {t("heroSubtitle")}
          </motion.p>

          {/* CTAs */}
          <motion.div variants={item} className="flex flex-wrap gap-3">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                className="h-12 px-7 gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25"
                onClick={() => scrollTo("services")}
              >
                <Wrench className="w-4 h-4" />
                {lang === "ar" ? "استكشف الخدمات" : "Explore Services"}
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-7 gap-2 rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                onClick={() => scrollTo("store")}
              >
                <ShoppingCart className="w-4 h-4" />
                {lang === "ar" ? "تصفّح المنتجات" : "Browse Products"}
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                variant="ghost"
                className="h-12 px-7 gap-2 rounded-xl border border-white/20 text-white/80 hover:text-white hover:bg-white/10"
                onClick={() => scrollTo("assistant")}
              >
                <Bot className="w-4 h-4 text-primary" />
                {lang === "ar" ? "جرّب الذكاء الاصطناعي" : "Try AI Assistant"}
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* ── KPI stats bar ── */}
      <motion.div
        className="relative px-8 xl:px-12 pb-10"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6, ease }}
      >
        <div className="flex flex-wrap gap-6 md:gap-10">
          {kpiItems.map((kpi, i) => (
            <motion.div
              key={i}
              className="flex items-center gap-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.08, duration: 0.45, ease }}
            >
              <div className="w-9 h-9 rounded-lg bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center shrink-0">
                <kpi.icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="text-xl font-bold text-white leading-none" dir="ltr">{kpi.value}</div>
                <div className="text-xs text-white/55 mt-0.5">{kpi.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Scroll fade into next section */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-b from-transparent to-background pointer-events-none" />
    </section>
  );
}
