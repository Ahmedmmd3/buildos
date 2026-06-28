import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useGate } from "@/lib/gate";
import { useLocation } from "wouter";
import { ROOM_BLANK, FINISH_TIERS, calculateBuild } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FadeUp } from "./motion";
import {
  Layers,
  Package,
  TreePine,
  Sparkles,
  LayoutGrid,
  Droplets,
  Zap,
  Gem,
  Calculator,
  Upload,
  ArrowUpRight,
  Coins,
} from "lucide-react";

/* ── Store category tiles ── */
const STORE_CATEGORIES = [
  { key: "cement",     icon: Layers,     ar: "الأسمنت",    en: "Cement"    },
  { key: "steel",      icon: Package,    ar: "الحديد",     en: "Steel"     },
  { key: "wood",       icon: TreePine,   ar: "الأخشاب",    en: "Wood"      },
  { key: "tiles",      icon: LayoutGrid, ar: "البلاط",     en: "Tiles"     },
  { key: "ceramics",   icon: Gem,        ar: "السيراميك",  en: "Ceramics"  },
  { key: "plumbing",   icon: Droplets,   ar: "السباكة",    en: "Plumbing"  },
  { key: "electrical", icon: Zap,        ar: "الكهربائيات", en: "Electrical"},
  { key: "glass",      icon: Sparkles,   ar: "الزجاج",     en: "Glass"     },
];

/* ── Compact Calculator ── */
function CompactCalculator() {
  const { t, lang } = useI18n();
  const [area, setArea] = useState(300);
  const [tier, setTier] = useState<string>(FINISH_TIERS[1].key);
  const [result, setResult] = useState<number | null>(null);

  const run = () => {
    const costPerM2 = FINISH_TIERS.find((f) => f.key === tier)?.costPerM2 ?? 1900;
    const r = calculateBuild({ area, floors: 2, costPerM2 });
    setResult(r.cost);
  };

  const nf = new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US");

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-3 flex-1">
        {/* Area input */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">{t("buildArea")}</Label>
          <Input
            type="number"
            min={20}
            value={area}
            onChange={(e) => { setArea(Math.max(0, Number(e.target.value))); setResult(null); }}
            className="h-8 text-sm bg-secondary/60 border-border"
          />
        </div>

        {/* Finish tier */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">{t("finishLevel")}</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {FINISH_TIERS.slice(0, 4).map((f) => (
              <button
                key={f.key}
                onClick={() => { setTier(f.key); setResult(null); }}
                className={`rounded-md border px-2 py-1.5 text-[11px] transition-colors ${
                  tier === f.key
                    ? "border-primary bg-primary/15 text-primary font-medium"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {lang === "ar" ? f.label.ar : f.label.en}
              </button>
            ))}
          </div>
        </div>

        {/* Calculate button */}
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          <Button size="sm" className="w-full gap-2 shadow-md shadow-primary/15" onClick={run}>
            <Calculator className="w-4 h-4" />
            {t("calculate")}
          </Button>
        </motion.div>

        {/* Result */}
        <AnimatePresence>
          {result !== null && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35 }}
              className="rounded-lg border border-primary/25 bg-primary/8 p-3 text-center"
            >
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                <Coins className="w-3.5 h-3.5" />
                {t("estimatedCost")}
              </div>
              <div className="text-xl font-bold text-primary">{formatCurrency(result, lang)}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{nf.format(area)} m² × 2 {lang === "ar" ? "أدوار" : "floors"}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        className="mt-3 w-full text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-1"
        onClick={() => document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" })}
      >
        {lang === "ar" ? "الحاسبة التفصيلية" : "Detailed calculator"}
        <ArrowUpRight className="w-3 h-3" />
      </button>
    </div>
  );
}

/* ── Main component ── */
export function MidSection() {
  const { t, lang } = useI18n();
  const gate = useGate();
  const [, setLocation] = useLocation();

  return (
    <section className="py-16 px-8 xl:px-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Column 1: AI Visualizer teaser ── */}
        <FadeUp delay={0}>
          <div className="relative rounded-2xl border border-border bg-secondary/30 overflow-hidden flex flex-col h-full min-h-[340px]">
            {/* Header */}
            <div className="px-5 pt-5 pb-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {lang === "ar" ? "جرّب بمساعدتك الآن" : "AI Visualizer"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {lang === "ar" ? "جديد" : "New"}
                </p>
              </div>
            </div>

            {/* Room preview image */}
            <div className="relative flex-1 mx-5 mb-5 rounded-xl overflow-hidden min-h-[160px]">
              <img
                src={ROOM_BLANK}
                alt="Room"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[hsl(222_47%_6%/0.60)]" />

              {/* Overlay CTA */}
              <div className="absolute bottom-3 inset-x-3 space-y-2">
                <p className="text-xs text-white/80 text-center leading-snug px-2">
                  {lang === "ar"
                    ? "ارفع صورة أرضك أو غرفة وشاهد المنتجات بالذكاء الاصطناعي"
                    : "Upload a photo of your room and preview materials with AI"}
                </p>
                <Button
                  size="sm"
                  className="w-full gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white backdrop-blur-sm shadow-none"
                  onClick={() => document.getElementById("visualizer")?.scrollIntoView({ behavior: "smooth" })}
                >
                  <Upload className="w-3.5 h-3.5" />
                  {lang === "ar" ? "ارفع الآن" : "Try Now"}
                </Button>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* ── Column 2: Store category tiles ── */}
        <FadeUp delay={0.08}>
          <div className="rounded-2xl border border-border bg-secondary/30 p-5 flex flex-col h-full min-h-[340px]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-foreground">
                {lang === "ar" ? "متجر مواد البناء" : "Building Materials"}
              </p>
              <button
                onClick={() => document.getElementById("store")?.scrollIntoView({ behavior: "smooth" })}
                className="text-[11px] text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                {lang === "ar" ? "عرض الكل" : "View all"}
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            {/* 4×2 category grid */}
            <div className="grid grid-cols-4 gap-2 flex-1 content-start">
              {STORE_CATEGORIES.map((cat, i) => (
                <motion.button
                  key={cat.key}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  whileHover={{ scale: 1.06, backgroundColor: "hsl(var(--secondary))" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => document.getElementById("store")?.scrollIntoView({ behavior: "smooth" })}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-secondary/50 p-3 transition-colors hover:border-primary/40"
                >
                  <cat.icon className="w-5 h-5 text-primary" />
                  <span className="text-[10px] text-muted-foreground leading-tight text-center">
                    {lang === "ar" ? cat.ar : cat.en}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* Browse store CTA */}
            <button
              onClick={() => document.getElementById("store")?.scrollIntoView({ behavior: "smooth" })}
              className="mt-4 w-full rounded-xl border border-border bg-secondary/50 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors flex items-center justify-center gap-1.5"
            >
              {lang === "ar" ? "تصفح جميع المنتجات" : "Browse all products"}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </FadeUp>

        {/* ── Column 3: Smart Calculator ── */}
        <FadeUp delay={0.16}>
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 flex flex-col h-full min-h-[340px]">
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
                <Calculator className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {lang === "ar" ? "حساب التكاليف الذكي" : "Smart Cost Calculator"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {lang === "ar" ? "500 ريال في الدقيقة" : "Estimate in seconds"}
                </p>
              </div>
            </div>

            <CompactCalculator />
          </div>
        </FadeUp>

      </div>
    </section>
  );
}
