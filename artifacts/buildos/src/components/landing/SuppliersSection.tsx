import React from "react";
import { useI18n } from "@/lib/i18n";
import { useListSuppliers } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categoryLabel } from "@/lib/labels";
import { Star, MapPin, BadgeCheck, Package } from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";

export function SuppliersSection() {
  const { t, lang } = useI18n();
  const { data: suppliers } = useListSuppliers();
  const top = (suppliers ?? []).slice(0, 8);

  return (
    <section id="suppliers" className="bg-card/40 border-y border-border py-20 scroll-mt-20">
      <div className="container mx-auto px-6">
        <FadeUp className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4 tracking-tight">{t("suppliersHeading")}</h2>
          <p className="text-muted-foreground">{t("suppliersTagline")}</p>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {top.map((s) => (
            <StaggerItem key={s.id}>
              <Card className="hover:border-primary/50 transition-colors h-full">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">
                        {(lang === "ar" ? s.nameAr : s.nameEn).charAt(0)}
                      </span>
                    </div>
                    {s.verified && (
                      <Badge variant="secondary" className="gap-1">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        {t("verified")}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold leading-snug">{lang === "ar" ? s.nameAr : s.nameEn}</h3>
                    <Badge variant="outline" className="mt-1">{categoryLabel(s.category, lang)}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground pt-1">
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-current text-[hsl(var(--accent))]" />
                      {s.rating}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="w-3.5 h-3.5" />
                      {s.productsCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {s.location}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
