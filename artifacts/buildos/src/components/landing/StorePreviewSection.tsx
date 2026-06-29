import React, { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Star, Search, Package, ShoppingCart, Check } from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";
import { useToast } from "@/hooks/use-toast";

interface PublicMaterial {
  id: number;
  nameEn: string;
  nameAr: string;
  category: string;
  price: number;
  unit: string;
  rating: number;
  imageUrl: string | null;
}

function usePublicMaterials() {
  return useQuery<PublicMaterial[]>({
    queryKey: ["public-materials"],
    queryFn: () =>
      fetch("/api/public/materials").then((r) => {
        if (!r.ok) throw new Error("Failed to load materials");
        return r.json();
      }),
    staleTime: 5 * 60 * 1000,
  });
}

function usePublicCategories() {
  return useQuery<string[]>({
    queryKey: ["public-material-categories"],
    queryFn: () =>
      fetch("/api/public/materials/categories").then((r) => {
        if (!r.ok) throw new Error("Failed to load categories");
        return r.json();
      }),
    staleTime: 10 * 60 * 1000,
  });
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

export function StorePreviewSection() {
  const { t, lang } = useI18n();
  const { addToCart, openCart } = useCart();
  const { toast } = useToast();
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [justAdded, setJustAdded] = useState<number | null>(null);

  const { data: allMaterials = [] } = usePublicMaterials();
  const { data: categories = [] } = usePublicCategories();

  const matched = allMaterials.filter((m) => {
    const categoryMatch = !category || m.category === category;
    if (!categoryMatch) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return m.nameEn.toLowerCase().includes(q) || m.nameAr.includes(search);
  });
  const filtered = showAll ? matched : matched.slice(0, 8);
  const hasMore = matched.length > 8;

  const handleAddToCart = (m: PublicMaterial) => {
    addToCart({
      id: m.id,
      nameEn: m.nameEn,
      nameAr: m.nameAr,
      price: m.price,
      unit: m.unit,
      imageUrl: m.imageUrl,
      supplierName: "",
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
    <section id="store" className="border-y border-border py-16 scroll-mt-16"
      style={{ background: "hsl(var(--card))" }}
    >
      <div className="px-8 xl:px-12">
        <FadeUp className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs text-primary font-medium uppercase tracking-widest mb-1">
              {lang === "ar" ? "المتجر" : "Marketplace"}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("storeHeading")}</h2>
          </div>
        </FadeUp>

        <FadeUp delay={0.1} className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-6">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="ps-9 bg-secondary/60 border-border"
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
            {categories.slice(0, 6).map((cat) => (
              <Button
                key={cat}
                variant={category === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory(cat)}
              >
                {categoryLabel(cat, lang)}
              </Button>
            ))}
          </div>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <StaggerItem key={m.id} className="flex flex-col">
              <Card className="flex flex-col overflow-hidden group h-full bg-secondary/40 border-border hover:border-primary/40 transition-colors">
                <div className="h-32 bg-secondary/60 flex items-center justify-center overflow-hidden">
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
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                      {categoryLabel(m.category, lang)}
                    </Badge>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="w-3.5 h-3.5 fill-current text-accent" />
                      {m.rating}
                    </span>
                  </div>
                  <h3 className="font-semibold leading-snug text-foreground">
                    {lang === "ar" ? m.nameAr : m.nameEn}
                  </h3>
                  <div className="flex items-end justify-between mt-auto pt-2">
                    <div>
                      <div className="text-lg font-bold text-primary">{formatCurrency(m.price, lang)}</div>
                      <div className="text-xs text-muted-foreground">/ {m.unit}</div>
                    </div>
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
            <Button size="lg" variant="outline" onClick={() => setShowAll(true)}
              className="border-border hover:border-primary/50"
            >
              {t("browseFullStore")}
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
