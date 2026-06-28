import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { FINISH_TIERS, calculateBuild, CalcResult } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, Coins, Clock, Layers } from "lucide-react";
import { FadeUp, SlideLeft, SlideRight } from "./motion";

export function CalculatorSection() {
  const { t, lang } = useI18n();
  const [area, setArea] = useState(300);
  const [floors, setFloors] = useState(2);
  const [tier, setTier] = useState(FINISH_TIERS[1].key as string);
  const [result, setResult] = useState<CalcResult | null>(null);

  const run = () => {
    const costPerM2 = FINISH_TIERS.find((f) => f.key === tier)?.costPerM2 ?? 1900;
    setResult(calculateBuild({ area, floors, costPerM2 }));
  };

  const nf = new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US");

  return (
    <section id="calculator" className="py-16 scroll-mt-16 px-8 xl:px-12">
      <FadeUp className="mb-10">
        <p className="text-xs text-primary font-medium uppercase tracking-widest mb-1">
          {lang === "ar" ? "الحاسبة" : "Calculator"}
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("calcHeading")}</h2>
        <p className="text-muted-foreground mt-2">{t("calcTagline")}</p>
      </FadeUp>

      <div className="grid lg:grid-cols-2 gap-6 items-stretch">
        <SlideLeft>
          <Card className="h-full bg-secondary/30 border-border">
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="calc-area" className="text-foreground">{t("buildArea")}</Label>
                <Input
                  id="calc-area"
                  type="number"
                  min={20}
                  value={area}
                  onChange={(e) => setArea(Math.max(0, Number(e.target.value)))}
                  className="bg-secondary/60 border-border focus:border-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="calc-floors" className="text-foreground">{t("floors")}</Label>
                <Input
                  id="calc-floors"
                  type="number"
                  min={1}
                  max={20}
                  value={floors}
                  onChange={(e) => setFloors(Math.max(1, Number(e.target.value)))}
                  className="bg-secondary/60 border-border focus:border-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">{t("finishLevel")}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {FINISH_TIERS.map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setTier(f.key)}
                      className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                        tier === f.key
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {lang === "ar" ? f.label.ar : f.label.en}
                    </button>
                  ))}
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" className="w-full gap-2 shadow-lg shadow-primary/20" onClick={run}>
                  <Calculator className="w-5 h-5" />
                  {t("calculate")}
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </SlideLeft>

        <SlideRight>
          <Card className="bg-secondary/20 border-border h-full">
            <CardContent className="p-6 h-full flex flex-col">
              <AnimatePresence mode="wait">
                {result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5 flex-1"
                  >
                    <motion.div
                      className="rounded-xl bg-primary/10 border border-primary/20 p-5 text-center"
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                        <Coins className="w-4 h-4" />
                        {t("estimatedCost")}
                      </div>
                      <div className="text-3xl font-bold text-primary">{formatCurrency(result.cost, lang)}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {t("totalBuiltArea")}: {nf.format(result.totalArea)} m²
                      </div>
                    </motion.div>

                    <div>
                      <div className="text-sm font-semibold mb-2 text-foreground">{t("materialsNeeded")}</div>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { icon: Layers, label: t("cementTons"), value: result.cement },
                          { icon: Layers, label: t("steelTons"), value: result.steel },
                          { icon: Layers, label: t("blocksUnits"), value: result.blocks },
                        ].map((m, i) => (
                          <motion.div
                            key={i}
                            className="rounded-lg border border-border bg-secondary/40 p-3 text-center"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }}
                          >
                            <m.icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                            <div className="text-lg font-bold text-foreground">{nf.format(m.value)}</div>
                            <div className="text-[11px] text-muted-foreground leading-tight">{m.label}</div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-lg border border-border bg-secondary/30 p-4 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {t("estimatedDuration")}
                      </span>
                      <span className="font-bold text-foreground">
                        {nf.format(result.months)} {t("monthsUnit")}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground">{t("disclaimerEstimate")}</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground py-12"
                  >
                    <motion.div
                      animate={{ rotate: [0, -8, 8, -8, 0], opacity: [0.4, 0.6, 0.4] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Calculator className="w-12 h-12 mb-3" />
                    </motion.div>
                    <p className="text-sm max-w-xs">{t("calcTagline")}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </SlideRight>
      </div>
    </section>
  );
}
