import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "@/lib/upload";
import { categoryLabel } from "@/lib/labels";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateMaterial,
  useUpdateMaterial,
  useListMaterialCategories,
  getListMaterialsQueryKey,
  getListMaterialCategoriesQueryKey,
  type Material,
} from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Upload, Package } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material?: Material | null;
  defaultSupplierName?: string;
}

interface FormState {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  price: string;
  unit: string;
  stock: string;
  supplierName: string;
  imageUrl: string;
}

const EMPTY = (supplier: string): FormState => ({
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  category: "cement",
  price: "",
  unit: "",
  stock: "0",
  supplierName: supplier,
  imageUrl: "",
});

export function ProductFormDialog({ open, onOpenChange, material, defaultSupplierName }: Props) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const { data: categories } = useListMaterialCategories();

  const [form, setForm] = useState<FormState>(EMPTY(defaultSupplierName ?? ""));
  const [uploading, setUploading] = useState(false);

  const createMutation = useCreateMaterial();
  const updateMutation = useUpdateMaterial();
  const isEdit = !!material;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    if (material) {
      setForm({
        nameEn: material.nameEn,
        nameAr: material.nameAr,
        descriptionEn: material.descriptionEn ?? "",
        descriptionAr: material.descriptionAr ?? "",
        category: material.category,
        price: String(material.price),
        unit: material.unit,
        stock: String(material.stock),
        supplierName: material.supplierName,
        imageUrl: material.imageUrl ?? "",
      });
    } else {
      setForm(EMPTY(defaultSupplierName ?? ""));
    }
  }, [open, material, defaultSupplierName]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      set("imageUrl", url);
    } catch {
      toast({ title: t("imageUploadError"), variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListMaterialCategoriesQueryKey() });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nameEn: form.nameEn.trim(),
      nameAr: form.nameAr.trim(),
      descriptionEn: form.descriptionEn.trim() || undefined,
      descriptionAr: form.descriptionAr.trim() || undefined,
      category: form.category,
      price: Number(form.price) || 0,
      unit: form.unit.trim(),
      stock: Number(form.stock) || 0,
      supplierName: form.supplierName.trim(),
      imageUrl: form.imageUrl || undefined,
    };
    try {
      if (isEdit && material) {
        await updateMutation.mutateAsync({ id: material.id, data: payload });
      } else {
        await createMutation.mutateAsync({ data: payload });
      }
      invalidate();
      toast({ title: t("productSaved") });
      onOpenChange(false);
    } catch {
      toast({ title: t("productSaveError"), variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? t("editProduct") : t("addProduct")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>{t("productImage")}</Label>
            <div className="flex items-center gap-3">
              <div className="h-20 w-20 rounded-md border bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Package className="h-7 w-7 text-muted-foreground" />
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFile}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="gap-2"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? t("uploading") : form.imageUrl ? t("changeImage") : t("uploadImage")}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="nameAr">{t("productNameAr")}</Label>
              <Input id="nameAr" required value={form.nameAr} onChange={(e) => set("nameAr", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameEn">{t("productNameEn")}</Label>
              <Input id="nameEn" required value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="descAr">{t("descriptionArLabel")}</Label>
              <Textarea id="descAr" rows={2} value={form.descriptionAr} onChange={(e) => set("descriptionAr", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="descEn">{t("descriptionEnLabel")}</Label>
              <Textarea id="descEn" rows={2} value={form.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("category")}</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => (
                    <SelectItem key={c.key} value={c.key}>
                      {categoryLabel(c.key, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">{t("supplierLabel")}</Label>
              <Input id="supplier" value={form.supplierName} onChange={(e) => set("supplierName", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="price">{t("price")}</Label>
              <Input id="price" type="number" min="0" step="0.01" required value={form.price} onChange={(e) => set("price", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">{t("unitLabel")}</Label>
              <Input id="unit" required placeholder={t("unitPlaceholder")} value={form.unit} onChange={(e) => set("unit", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">{t("stock")}</Label>
              <Input id="stock" type="number" min="0" value={form.stock} onChange={(e) => set("stock", e.target.value)} />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={isSaving || uploading} className="gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? t("saving") : t("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
