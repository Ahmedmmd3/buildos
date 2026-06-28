import React, { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useGate } from "@/lib/gate";
import { useCart } from "@/lib/cart";
import { useListMaterials, useListMaterialCategories } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Star, Search, Package, ShoppingCart, Check } from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";
import { useToast } from "@/hooks/use-toast";

export function StorePreviewSection() {
  const { t, lang } = useI18n();
  const gate = useGate();
  const [, setLocation] = useLocation();
  const { addToCart, openCart } = useCart();
  const { toast } = useToast();
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [justAdded, setJustAdded] = useState<number | null>(null);
  const { data: categories } = useListMaterialCategories();
  const { data: materials } = useListMaterials(category ? { category } : undefined);

  const matched = (materials ?? []).filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return m.nameEn.toLowerCase().includes(q) || m.nameAr.includes(search);
  });
  const filtered = showAll ? matched : matched.slice(0, 8);
  const hasMore = matched.length > 8;

  const handleAddToCart = (m: (typeof filtered)[0]) => {
    addToCart({
      id: m.id,
      nameEn: m.nameEn,
      nameAr: m.nameAr,
      price: m.price,
      unit: m.unit,
      imageUrl: m.imageUrl,
      supplierName: m.supplierName,
      category: m.category,
    });
    setJustAdded(m.id);
    setTimeout(() => setJustAdded(null), 1800);
    toast({
      title: t("addedToCart"),
      description: lang === "ar" ? m.nameAr : m.nameEn,
      action: (
        <Button size="sm" variant="outline" onClick={openCart}>
          {t("viewCart")}
        </Button>
      ) as any,
    });
  };

  return (
    <section id="store" className="bg-card/40 border-y border-border py-20 scroll-mt-20">
      <div className="container mx-auto px-6">
        <FadeUp className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4 tracking-tight">{t("storeHeading")}</h2>
          <p className="text-muted-foreground">{t("storeTagline")}</p>
        </FadeUp>

        <FadeUp delay={0.1} className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-6">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="ps-9 bg-background"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant={category === "" ? "default" : "outline"} size="sm" onClick={() => setCategory("")}>
              {t("all")}
            </Button>
            {categories?.slice(0, 6).map((c) => (
              <Button
                key={c.key}
                variant={category === c.key ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory(c.key)}
              >
                {categoryLabel(c.key, lang)}
              </Button>
            ))}
          </div>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <StaggerItem key={m.id} className="flex flex-col">
              <Card className="flex flex-col overflow-hidden group h-full">
                <div className="h-32 bg-secondary flex items-center justify-center overflow-hidden">
                  {m.imageUrl ? (
                    <motion.img
                      src={m.imageUrl}
                      alt={lang === "ar" ? m.nameAr : m.nameEn}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.08 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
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
                  <h3 className="font-semibold leading-snug">{lang === "ar" ? m.nameAr : m.nameEn}</h3>
                  <p className="text-xs text-muted-foreground">{m.supplierName}</p>
                  <div className="flex items-end justify-between mt-auto pt-2">
                    <div>
                      <div className="text-lg font-bold text-primary">{formatCurrency(m.price, lang)}</div>
                      <div className="text-xs text-muted-foreground">/ {m.unit}</div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => gate(() => setLocation("/app/orders"))}
                      >
                        {t("requestQuote")}
                      </Button>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          variant={justAdded === m.id ? "secondary" : "default"}
                          className="gap-1.5 transition-all"
                          onClick={() => handleAddToCart(m)}
                        >
                          <AnimatedCartIcon added={justAdded === m.id} />
                          {justAdded === m.id ? t("added") : t("addToCart")}
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {!showAll && hasMore && (
          <motion.div
            className="text-center mt-10"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Button size="lg" variant="outline" onClick={() => setShowAll(true)}>
              {t("browseFullStore")}
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}

function AnimatedCartIcon({ added }: { added: boolean }) {
  return (
    <motion.span
      key={added ? "check" : "cart"}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
    </motion.span>
  );
}
