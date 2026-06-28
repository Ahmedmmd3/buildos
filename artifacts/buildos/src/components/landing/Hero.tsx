import React from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Wrench, ShoppingCart, Bot, TrendingUp, FileText, Package } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.72, ease } },
};

/* ─── Floating mock dashboard panel ─── */
function AppPreviewPanel({ lang }: { lang: string }) {
  const isAr = lang === "ar";

  const stats = [
    { label: isAr ? "مشروع نشط" : "Active projects", value: "٢٤", color: "bg-primary" },
    { label: isAr ? "إجمالي الإيرادات" : "Revenue", value: isAr ? "١.٢م" : "1.2M", color: "bg-accent" },
    { label: isAr ? "طلبات معلقة" : "Pending", value: "٧", color: "bg-primary/60" },
  ];

  const contracts = [
    { name: isAr ? "عقد تصميم المجمع السكني" : "Residential Complex Design", party: isAr ? "شركة العمران" : "Al-Umran Co.", status: isAr ? "نشط" : "Active", active: true },
    { name: isAr ? "تركيب أنظمة كهربائية" : "Electrical Systems Install", party: isAr ? "مقاولو الخليج" : "Gulf Contractors", status: isAr ? "مسودة" : "Draft", active: false },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateY: -8 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ duration: 1, ease, delay: 0.5 }}
      style={{ perspective: "1000px" }}
      className="relative w-full max-w-sm mx-auto lg:mx-0"
    >
      {/* Glow */}
      <div className="absolute -inset-4 bg-accent/10 rounded-3xl blur-2xl pointer-events-none" />

      {/* Main card */}
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Header bar */}
        <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border bg-secondary/40">
          <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-accent/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-primary/30" />
          <span className="ms-2 text-xs text-muted-foreground font-mono">buildos.sa/app</span>
        </div>

        <div className="p-4 space-y-4">
          {/* Mini stats */}
          <div className="grid grid-cols-3 gap-2">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1, duration: 0.5 }}
                className="rounded-xl bg-secondary/60 p-3 text-center"
              >
                <div className={`text-lg font-bold ${i === 1 ? "text-accent" : "text-foreground"}`} dir="ltr">
                  {s.value}
                </div>
                <div className="text-[9px] text-muted-foreground mt-0.5 leading-tight">{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Mini chart (SVG sparkline) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="rounded-xl bg-secondary/40 p-3"
          >
            <div className="text-[10px] text-muted-foreground mb-2">{isAr ? "الإيرادات — ٦ أشهر" : "Revenue — 6 months"}</div>
            <svg viewBox="0 0 200 50" className="w-full h-10" preserveAspectRatio="none">
              <defs>
                <linearGradient id="heroChartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(18 68% 46%)" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="hsl(18 68% 46%)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,40 L33,30 L66,35 L100,20 L133,25 L166,12 L200,8 L200,50 L0,50 Z" fill="url(#heroChartGrad)" />
              <path d="M0,40 L33,30 L66,35 L100,20 L133,25 L166,12 L200,8" fill="none" stroke="hsl(18 68% 46%)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </motion.div>

          {/* Recent contracts */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.5 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-1.5">
              <FileText className="w-3 h-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground font-medium">{isAr ? "أحدث العقود" : "Recent contracts"}</span>
            </div>
            {contracts.map((c, i) => (
              <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{c.name}</p>
                  <p className="text-[9px] text-muted-foreground">{c.party}</p>
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full shrink-0 font-medium ${
                  c.active ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"
                }`}>{c.status}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Floating decorative chips */}
      <motion.div
        initial={{ opacity: 0, x: 20, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.5, duration: 0.6, ease }}
        className="absolute -top-4 -end-4 bg-card border border-border rounded-xl px-3 py-2 shadow-lg flex items-center gap-2"
      >
        <TrendingUp className="w-4 h-4 text-accent" />
        <span className="text-xs font-semibold">{isAr ? "+٣٤٪ إنجاز" : "+34% done"}</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -20, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.7, duration: 0.6, ease }}
        className="absolute -bottom-4 -start-4 bg-card border border-border rounded-xl px-3 py-2 shadow-lg flex items-center gap-2"
      >
        <Package className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold">{isAr ? "٥٢ مورّد" : "52 suppliers"}</span>
      </motion.div>
    </motion.div>
  );
}

/* ─── Hero ─── */
export function Hero() {
  const { t, dir, lang } = useI18n();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  /* Split the title into two lines for editorial display */
  const titleLines = lang === "ar"
    ? ["ابنِ أفضل.", "أنجز أسرع."]
    : ["Build smarter.", "Deliver faster."];

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      {/* Subtle warm grain texture overlay */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(ellipse 80% 60% at 50% -10%, hsl(18 68% 46% / 0.06) 0%, transparent 70%)" }}
      />

      <div className="container mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── Text column ── */}
          <motion.div
            className="space-y-8"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {/* Pill badge */}
            <motion.div variants={item}>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-1.5 text-sm text-muted-foreground shadow-sm">
                <motion.span
                  className="w-2 h-2 rounded-full bg-accent"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                />
                {lang === "ar" ? "منصة بناء احترافية ثنائية اللغة" : "Professional bilingual construction platform"}
              </span>
            </motion.div>

            {/* Display headline — serif editorial */}
            <motion.div variants={item} className="space-y-1">
              {titleLines.map((line, i) => (
                <h1
                  key={i}
                  className="font-display text-5xl md:text-6xl xl:text-7xl leading-[1.1] tracking-tight text-foreground"
                >
                  {i === 1 ? (
                    <span className="text-accent italic">{line}</span>
                  ) : line}
                </h1>
              ))}
            </motion.div>

            {/* Subtitle */}
            <motion.p variants={item} className="text-lg text-muted-foreground max-w-md leading-relaxed">
              {t("heroSubtitle")}
            </motion.p>

            {/* CTA buttons */}
            <motion.div variants={item} className="flex flex-wrap gap-3">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" className="h-12 px-7 gap-2 rounded-xl" onClick={() => scrollTo("services")}>
                  <Wrench className="w-4 h-4" />
                  {t("exploreServices")}
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" variant="outline" className="h-12 px-7 gap-2 rounded-xl bg-card" onClick={() => scrollTo("store")}>
                  <ShoppingCart className="w-4 h-4" />
                  {t("browseProducts")}
                  <Arrow className="w-4 h-4" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" variant="ghost" className="h-12 px-7 gap-2 rounded-xl border border-border" onClick={() => scrollTo("assistant")}>
                  <Bot className="w-4 h-4 text-accent" />
                  {t("tryAI")}
                </Button>
              </motion.div>
            </motion.div>

            {/* Stats row */}
            <motion.div variants={item} className="flex items-center gap-8 pt-2">
              {[
                { value: "200+", label: t("activeProjects") },
                { value: "50+",  label: t("suppliers") },
                { value: "98%",  label: t("completionRate") },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-2xl font-bold text-foreground" dir="ltr">{s.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* ── Preview panel column ── */}
          <motion.div
            className="hidden lg:flex justify-center lg:justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <AppPreviewPanel lang={lang} />
          </motion.div>
        </div>
      </div>

      {/* Bottom fade separator */}
      <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-b from-transparent to-background pointer-events-none" />
    </section>
  );
}
