import React, { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { FINISH_TIERS, calculateBuild, CalcResult } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, Coins, Clock, Layers } from "lucide-react";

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
    <section id="calculator" className="container mx-auto px-6 py-20 scroll-mt-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("calcHeading")}</h2>
        <p className="text-muted-foreground">{t("calcTagline")}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-stretch">
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="calc-area">{t("buildArea")}</Label>
              <Input
                id="calc-area"
                type="number"
                min={20}
                value={area}
                onChange={(e) => setArea(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="calc-floors">{t("floors")}</Label>
              <Input
                id="calc-floors"
                type="number"
                min={1}
                max={20}
                value={floors}
                onChange={(e) => setFloors(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("finishLevel")}</Label>
              <div className="grid grid-cols-2 gap-2">
                {FINISH_TIERS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setTier(f.key)}
                    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                      tier === f.key
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {lang === "ar" ? f.label.ar : f.label.en}
                  </button>
                ))}
              </div>
            </div>
            <Button size="lg" className="w-full gap-2" onClick={run}>
              <Calculator className="w-5 h-5" />
              {t("calculate")}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/60">
          <CardContent className="p-6 h-full flex flex-col">
            {result ? (
              <div className="space-y-5 flex-1">
                <div className="rounded-xl bg-primary/10 p-5 text-center">
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                    <Coins className="w-4 h-4" />
                    {t("estimatedCost")}
                  </div>
                  <div className="text-3xl font-bold text-primary">{formatCurrency(result.cost, lang)}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {t("totalBuiltArea")}: {nf.format(result.totalArea)} m²
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold mb-2">{t("materialsNeeded")}</div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { icon: Layers, label: t("cementTons"), value: result.cement },
                      { icon: Layers, label: t("steelTons"), value: result.steel },
                      { icon: Layers, label: t("blocksUnits"), value: result.blocks },
                    ].map((m, i) => (
                      <div key={i} className="rounded-lg border border-border p-3 text-center">
                        <m.icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                        <div className="text-lg font-bold">{nf.format(m.value)}</div>
                        <div className="text-[11px] text-muted-foreground leading-tight">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-border p-4 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {t("estimatedDuration")}
                  </span>
                  <span className="font-bold">
                    {nf.format(result.months)} {t("monthsUnit")}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">{t("disclaimerEstimate")}</p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground py-12">
                <Calculator className="w-12 h-12 mb-3 opacity-40" />
                <p className="text-sm max-w-xs">{t("calcTagline")}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
