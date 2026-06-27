import React, { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useGate } from "@/lib/gate";
import { SERVICES, ServiceContent } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Clock, ArrowUpRight } from "lucide-react";
import * as Icons from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";

function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const map: Record<string, React.ComponentType<{ className?: string }>> = {
    ruler: Icons.Ruler,
    "building-2": Icons.Building2,
    sofa: Icons.Sofa,
    "panels-top-left": Icons.PanelsTopLeft,
    plug: Icons.Plug,
    "hard-hat": Icons.HardHat,
  };
  const Cmp = map[name] ?? Icons.Wrench;
  return <Cmp className={className} />;
}

export function ServicesSection() {
  const { t, lang } = useI18n();
  const gate = useGate();
  const [, setLocation] = useLocation();
  const [active, setActive] = useState<ServiceContent | null>(null);
  const bi = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);

  return (
    <section id="services" className="container mx-auto px-6 py-20 scroll-mt-20">
      <FadeUp className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("servicesHeading")}</h2>
        <p className="text-muted-foreground">{t("servicesTagline")}</p>
      </FadeUp>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SERVICES.map((s) => (
          <StaggerItem key={s.key}>
            <Card
              className="group hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer h-full"
              onClick={() => setActive(s)}
            >
              <CardHeader>
                <motion.div
                  className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2"
                  whileHover={{ scale: 1.12, backgroundColor: "hsl(var(--primary)/0.2)" }}
                  transition={{ duration: 0.2 }}
                >
                  <ServiceIcon name={s.icon} className="w-6 h-6 text-primary" />
                </motion.div>
                <CardTitle className="text-lg flex items-center justify-between gap-2">
                  {bi(s.name)}
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground min-h-[3rem]">{bi(s.desc)}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("startingFrom")}{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(s.priceFrom, lang)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {bi(s.duration)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {active && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <ServiceIcon name={active.icon} className="w-6 h-6 text-primary" />
                  </div>
                  <DialogTitle className="text-2xl">{bi(active.name)}</DialogTitle>
                </div>
              </DialogHeader>

              <div className="space-y-5">
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">{t("about")}</h4>
                  <p className="text-sm leading-relaxed">{bi(active.longDesc)}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-muted-foreground">{t("startingFrom")}</div>
                    <div className="text-lg font-bold text-primary">{formatCurrency(active.priceFrom, lang)}</div>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-muted-foreground">{t("duration")}</div>
                    <div className="text-lg font-bold">{bi(active.duration)}</div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">{t("gallery")}</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {active.gallery.map((src, i) => (
                      <img key={i} src={src} alt="" className="aspect-[4/3] w-full rounded-md object-cover" />
                    ))}
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => gate(() => setLocation("/app/services"))}
                >
                  {t("requestService")}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
