import React, { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart";
import {
  useListMaterials,
  useListMaterialCategories,
  type Material,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { ProductFormDialog } from "@/components/store/ProductFormDialog";
import { Star, Search, Package, Plus, Pencil, ShoppingCart, Check } from "lucide-react";

export default function Store() {
  const { t, lang } = useI18n();
  const { role, user } = useAuth();
  const { addToCart, openCart, items } = useCart();
  const canManage = role === "supplier" || role === "admin";
  const canBuy = role === "client" || role === "contractor" || role === "admin";
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
  const { data: categories } = useListMaterialCategories();
  const { data: materials, isLoading } = useListMaterials(
    category ? { category } : undefined,
  );

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (m: Material) => {
    setEditing(m);
    setDialogOpen(true);
  };

  const handleAddToCart = (m: Material) => {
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
    setAddedIds((prev) => new Set(prev).add(m.id));
    openCart();
    setTimeout(() => {
      setAddedIds((prev) => { const s = new Set(prev); s.delete(m.id); return s; });
    }, 2000);
  };

  const filtered = materials?.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.nameEn.toLowerCase().includes(q) || m.nameAr.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t("store")}</h1>
          <p className="text-muted-foreground mt-1">{t("storeSubtitle")}</p>
        </div>
        {canManage && (
          <Button onClick={openAdd} className="gap-2 shrink-0">
            <Plus className="w-4 h-4" />
            {t("addProduct")}
          </Button>
        )}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="flex flex-col overflow-hidden">
              <Skeleton className="h-32 w-full rounded-none" />
              <CardContent className="flex flex-col gap-2 flex-1 p-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-4 w-8" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex items-end justify-between mt-auto pt-2">
                  <div className="space-y-1">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <Skeleton className="h-8 w-24 rounded-md" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !filtered?.length ? (
        <div className="text-center text-muted-foreground py-12">{t("noData")}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <Card key={m.id} className="flex flex-col overflow-hidden">
              <div className="relative h-32 bg-secondary flex items-center justify-center">
                {m.imageUrl ? (
                  <img
                    src={m.imageUrl}
                    alt={lang === "ar" ? m.nameAr : m.nameEn}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="w-10 h-10 text-muted-foreground" />
                )}
                {canManage && (
                  <Button
                    size="icon"
                    variant="secondary"
                    onClick={() => openEdit(m)}
                    className="absolute top-2 end-2 h-8 w-8 shadow-sm"
                    aria-label={t("edit")}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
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
                  {canBuy && (
                    <Button
                      size="sm"
                      variant={addedIds.has(m.id) ? "secondary" : "default"}
                      className="gap-1.5 transition-all"
                      onClick={() => handleAddToCart(m)}
                    >
                      {addedIds.has(m.id)
                        ? <><Check className="w-3.5 h-3.5" />{t("addedToCart")}</>
                        : <><ShoppingCart className="w-3.5 h-3.5" />{t("addToCart")}</>
                      }
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {canManage && (
        <ProductFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          material={editing}
          defaultSupplierName={user?.name}
        />
      )}
    </div>
  );
}
