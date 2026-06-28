import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useGate } from "@/lib/gate";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";
import { categoryLabel } from "@/lib/labels";

export function CartDrawer() {
  const { t, lang, dir } = useI18n();
  const { items, removeFromCart, updateQty, clearCart, totalPrice, isOpen, closeCart } = useCart();
  const gate = useGate();
  const [, setLocation] = useLocation();
  const isRtl = dir === "rtl";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const handleCheckout = () => {
    closeCart();
    gate(() => setLocation("/app/orders"), "/app/orders");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            key="drawer"
            className={`fixed top-0 ${isRtl ? "left-0" : "right-0"} h-full z-50 w-full sm:w-96 bg-background border-${isRtl ? "r" : "l"} border-border flex flex-col shadow-2xl`}
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">{t("cartTitle")}</h2>
                {items.length > 0 && (
                  <span className="rounded-full bg-primary text-primary-foreground text-xs font-bold w-5 h-5 flex items-center justify-center">
                    {items.reduce((s, i) => s + i.qty, 0)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <Button variant="ghost" size="sm" className="text-muted-foreground text-xs gap-1" onClick={clearCart}>
                    <Trash2 className="w-3.5 h-3.5" />
                    {t("cartClear")}
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={closeCart}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              <AnimatePresence initial={false}>
                {items.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center h-full py-20 text-center text-muted-foreground"
                  >
                    <ShoppingBag className="w-14 h-14 mb-4 opacity-20" />
                    <p className="font-medium">{t("cartEmpty")}</p>
                    <p className="text-sm mt-1 opacity-70">{t("cartEmptyHint")}</p>
                  </motion.div>
                ) : (
                  items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: isRtl ? -40 : 40, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex gap-3 rounded-xl border border-border bg-card p-3"
                    >
                      {/* Image */}
                      <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden shrink-0">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={lang === "ar" ? item.nameAr : item.nameEn} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                            {categoryLabel(item.category, lang).charAt(0)}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm leading-snug truncate">{lang === "ar" ? item.nameAr : item.nameEn}</p>
                        <p className="text-xs text-muted-foreground truncate">{item.supplierName}</p>
                        <p className="text-sm font-bold text-primary mt-1">{formatCurrency(item.price * item.qty, lang)}</p>
                        <p className="text-[11px] text-muted-foreground">{formatCurrency(item.price, lang)} / {item.unit}</p>
                      </div>

                      {/* Qty + Remove */}
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button onClick={() => removeFromCart(item.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <div className="flex items-center gap-1 border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-secondary transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-sm font-medium">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-secondary transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-5 py-5 border-t border-border space-y-4 shrink-0 bg-card/50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{t("cartSubtotal")}</span>
                  <span className="text-xl font-bold text-primary">{formatCurrency(totalPrice, lang)}</span>
                </div>
                <Button size="lg" className="w-full gap-2" onClick={handleCheckout}>
                  {t("cartCheckout")}
                  <Arrow className="w-4 h-4" />
                </Button>
                <p className="text-center text-xs text-muted-foreground">{t("cartLoginHint")}</p>
              </motion.div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
