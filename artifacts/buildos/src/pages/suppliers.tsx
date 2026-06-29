import React from "react";
import { useI18n } from "@/lib/i18n";
import { useListSuppliers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categoryLabel } from "@/lib/labels";
import { Star, MapPin, BadgeCheck, Package } from "lucide-react";

export default function Suppliers() {
  const { t, lang } = useI18n();
  const { data: suppliers, isLoading } = useListSuppliers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("suppliers")}</h1>
        <p className="text-muted-foreground mt-1">{t("suppliersSubtitle")}</p>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-12">{t("loading")}</div>
      ) : !suppliers?.length ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <Package className="w-12 h-12 opacity-30" />
          <p>{t("noSuppliersFound")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((s) => (
            <Card key={s.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg leading-snug flex items-center gap-1.5">
                    {lang === "ar" ? s.nameAr : s.nameEn}
                    {s.verified && (
                      <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
                    )}
                  </CardTitle>
                  <Badge variant="secondary">{categoryLabel(s.category, lang)}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  {s.location}
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-current text-[hsl(var(--accent))]" />
                    {s.rating}
                  </span>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Package className="w-4 h-4" />
                    {s.productsCount} {t("products")}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
