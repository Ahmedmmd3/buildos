import React, { useState } from "react";
import { useI18n } from "@/lib/i18n";
import {
  useListMaterials,
  useListMaterialCategories,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Star, Search, Package } from "lucide-react";

export default function Store() {
  const { t, lang } = useI18n();
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const { data: categories } = useListMaterialCategories();
  const { data: materials, isLoading } = useListMaterials(
    category ? { category } : undefined,
  );

  const filtered = materials?.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.nameEn.toLowerCase().includes(q) || m.nameAr.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("store")}</h1>
        <p className="text-muted-foreground mt-1">{t("storeSubtitle")}</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="ps-9"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={category === "" ? "default" : "outline"}
          size="sm"
          onClick={() => setCategory("")}
        >
          {t("all")}
        </Button>
        {categories?.map((c) => (
          <Button
            key={c.key}
            variant={category === c.key ? "default" : "outline"}
            size="sm"
            onClick={() => setCategory(c.key)}
          >
            {categoryLabel(c.key, lang)}
            <span className="ms-1.5 text-xs opacity-70">{c.count}</span>
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-12">{t("loading")}</div>
      ) : !filtered?.length ? (
        <div className="text-center text-muted-foreground py-12">{t("noData")}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <Card key={m.id} className="flex flex-col overflow-hidden">
              <div className="h-32 bg-secondary flex items-center justify-center">
                {m.imageUrl ? (
                  <img
                    src={m.imageUrl}
                    alt={lang === "ar" ? m.nameAr : m.nameEn}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="w-10 h-10 text-muted-foreground" />
                )}
              </div>
              <CardContent className="flex flex-col gap-2 flex-1 p-4">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{categoryLabel(m.category, lang)}</Badge>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="w-3.5 h-3.5 fill-current text-[hsl(var(--accent))]" />
                    {m.rating}
                  </span>
                </div>
                <h3 className="font-semibold leading-snug">
                  {lang === "ar" ? m.nameAr : m.nameEn}
                </h3>
                <p className="text-xs text-muted-foreground">{m.supplierName}</p>
                <div className="flex items-end justify-between mt-auto pt-2">
                  <div>
                    <div className="text-lg font-bold text-primary">
                      {formatCurrency(m.price, lang)}
                    </div>
                    <div className="text-xs text-muted-foreground">/ {m.unit}</div>
                  </div>
                  <Button size="sm">{t("addToOrder")}</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
