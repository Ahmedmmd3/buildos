import React from "react";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categoryLabel } from "@/lib/labels";
import { Star, MapPin, BadgeCheck, Package } from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";

interface PublicSupplier {
  nameEn: string;
  nameAr: string;
  category: string;
  rating: number;
  productsCount: number;
  location: string;
  verified: boolean;
}

function usePublicSuppliers() {
  return useQuery<PublicSupplier[]>({
    queryKey: ["public-suppliers"],
    queryFn: () =>
      fetch("/api/public/suppliers").then((r) => {
        if (!r.ok) throw new Error("Failed to load suppliers");
        return r.json();
      }),
    staleTime: 5 * 60 * 1000,
  });
}

export function SuppliersSection() {
  const { t, lang } = useI18n();
  const { data: suppliers = [] } = usePublicSuppliers();

  return (
    <section id="suppliers" className="border-y border-border py-16 scroll-mt-16"
      style={{ background: "hsl(var(--card))" }}
    >
      <div className="px-8 xl:px-12">
        <FadeUp className="mb-10">
          <p className="text-xs text-primary font-medium uppercase tracking-widest mb-1">
            {lang === "ar" ? "الموردون" : "Suppliers"}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("suppliersHeading")}</h2>
          <p className="text-muted-foreground mt-2">{t("suppliersTagline")}</p>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {suppliers.map((s, i) => (
            <StaggerItem key={i}>
              <Card className="hover:border-primary/40 transition-colors h-full bg-secondary/30 border-border">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">
                        {(lang === "ar" ? s.nameAr : s.nameEn).charAt(0)}
                      </span>
                    </div>
                    {s.verified && (
                      <Badge className="gap-1 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        {t("verified")}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold leading-snug text-foreground">
                      {lang === "ar" ? s.nameAr : s.nameEn}
                    </h3>
                    <Badge variant="outline" className="mt-1 border-border text-muted-foreground">
                      {categoryLabel(s.category, lang)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground pt-1">
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-current text-accent" />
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
