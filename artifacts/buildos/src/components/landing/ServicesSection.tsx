import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useCreateServiceRequest } from "@workspace/api-client-react";
import { SERVICES, ServiceContent } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Clock, ArrowUpRight, Send, LogIn, ChevronLeft, ChevronRight } from "lucide-react";
import * as Icons from "lucide-react";
import { FadeUp } from "./motion";
import { useToast } from "@/hooks/use-toast";
import { GATE_RETURN_KEY } from "@/lib/gate";

const PENDING_SERVICE_KEY = "gate_pending_service";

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

interface InquiryForm {
  clientName: string;
  phone: string;
  notes: string;
}

export function ServicesSection() {
  const { t, lang, dir } = useI18n();
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();
  const { mutate: createRequest, isPending } = useCreateServiceRequest();

  const [active, setActive] = useState<ServiceContent | null>(null);
  const [form, setForm] = useState<InquiryForm>({ clientName: "", phone: "", notes: "" });
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const bi = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);

  const openDialog = (s: ServiceContent) => {
    gate(() => {
      setActive(s);
      setShowSignInPrompt(false);
      setForm({ clientName: user?.name ?? "", phone: "", notes: "" });
    });
  };

  const closeDialog = () => {
    setActive(null);
    setShowSignInPrompt(false);
  };

  useEffect(() => {
    if (isLoading) return;
    const pending = localStorage.getItem(PENDING_SERVICE_KEY);
    if (!pending) return;
    try {
      const { serviceKey, form: savedForm } = JSON.parse(pending) as {
        serviceKey: string;
        form: InquiryForm;
      };
      localStorage.removeItem(PENDING_SERVICE_KEY);
      const service = SERVICES.find((s) => s.key === serviceKey);
      if (service) {
        setActive(service);
        setForm(isAuthenticated && user?.name ? { ...savedForm, clientName: user.name } : savedForm);
        setShowSignInPrompt(false);
      }
    } catch {
      localStorage.removeItem(PENDING_SERVICE_KEY);
    }
  }, [isLoading, isAuthenticated, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName.trim()) return;
    if (!isAuthenticated) { setShowSignInPrompt(true); return; }
    if (!active) return;

    createRequest(
      {
        data: {
          serviceType: active.key,
          titleEn: active.name.en,
          titleAr: active.name.ar,
          clientName: form.clientName.trim(),
          descriptionEn: form.notes.trim() || undefined,
          descriptionAr: form.notes.trim() || undefined,
          location: form.phone.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: t("inquirySuccess"), description: t("inquirySuccessDesc") });
          closeDialog();
        },
        onError: () => {
          toast({ title: t("errorGeneric"), variant: "destructive" });
        },
      },
    );
  };

  const handleGoToLogin = () => {
    if (active) {
      localStorage.setItem(
        PENDING_SERVICE_KEY,
        JSON.stringify({ serviceKey: active.key, form }),
      );
      localStorage.setItem(GATE_RETURN_KEY, "/");
    }
    setLocation("/login");
  };

  const scroll = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = 320;
    const delta = direction === "next"
      ? (dir === "rtl" ? -amount : amount)
      : (dir === "rtl" ? amount : -amount);
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section id="services" className="py-16 scroll-mt-16">
      <div className="px-8 xl:px-12">
        {/* Header */}
        <FadeUp className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs text-primary font-medium uppercase tracking-widest mb-1">
              {lang === "ar" ? "خدماتنا" : "Our Services"}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("servicesHeading")}</h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => scroll("prev")}
              className="w-9 h-9 rounded-full border border-border bg-secondary/60 flex items-center justify-center hover:border-primary/50 hover:bg-secondary transition-colors"
              aria-label="Previous"
            >
              {dir === "rtl" ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              onClick={() => scroll("next")}
              className="w-9 h-9 rounded-full border border-border bg-secondary/60 flex items-center justify-center hover:border-primary/50 hover:bg-secondary transition-colors"
              aria-label="Next"
            >
              {dir === "rtl" ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </FadeUp>
      </div>

      {/* Horizontal scroll row */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-4 px-8 xl:px-12 scrollbar-none"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {SERVICES.map((s, i) => (
          <motion.div
            key={s.key}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.07, duration: 0.5 }}
            className="shrink-0 w-[240px]"
          >
            <Card
              className="group h-full cursor-pointer hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 bg-card/80"
              onClick={() => openDialog(s)}
            >
              <CardHeader className="pb-2">
                <motion.div
                  className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3"
                  whileHover={{ scale: 1.1, backgroundColor: "hsl(var(--primary)/0.2)" }}
                  transition={{ duration: 0.2 }}
                >
                  <ServiceIcon name={s.icon} className="w-6 h-6 text-primary" />
                </motion.div>
                <CardTitle className="text-base flex items-start justify-between gap-2 leading-snug">
                  {bi(s.name)}
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{bi(s.desc)}</p>
                <div className="pt-1 border-t border-border space-y-1">
                  <div className="text-xs text-muted-foreground">
                    {t("startingFrom")}{" "}
                    <span className="font-semibold text-primary">{formatCurrency(s.priceFrom, lang)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {bi(s.duration)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Service detail dialog */}
      <Dialog open={!!active} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
          {active && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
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
                  <div className="rounded-lg border border-border bg-secondary/40 p-3">
                    <div className="text-xs text-muted-foreground">{t("startingFrom")}</div>
                    <div className="text-lg font-bold text-primary">{formatCurrency(active.priceFrom, lang)}</div>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/40 p-3">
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

                <div className="rounded-xl border border-border bg-secondary/30 p-5 space-y-4">
                  <h4 className="font-semibold">{t("inquiryFormTitle")}</h4>

                  <AnimatePresence mode="wait">
                    {showSignInPrompt ? (
                      <motion.div
                        key="sign-in-prompt"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-3 text-center py-2"
                      >
                        <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
                          <LogIn className="w-6 h-6 text-primary" />
                        </div>
                        <p className="font-medium">{t("signInToSubmit")}</p>
                        <p className="text-sm text-muted-foreground">{t("signInToSubmitDesc")}</p>
                        <div className="flex flex-col sm:flex-row gap-2 justify-center">
                          <Button onClick={handleGoToLogin} className="gap-2">
                            <LogIn className="w-4 h-4" />
                            {t("goToLogin")}
                          </Button>
                          <Button variant="outline" onClick={() => setShowSignInPrompt(false)}>
                            {t("backToForm")}
                          </Button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleSubmit}
                        className="space-y-3"
                      >
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <Label htmlFor="inq-name">{t("yourName")} *</Label>
                            <Input
                              id="inq-name"
                              value={form.clientName}
                              onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))}
                              placeholder={t("yourNamePlaceholder")}
                              required
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="inq-phone">{t("yourPhone")}</Label>
                            <Input
                              id="inq-phone"
                              value={form.phone}
                              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                              placeholder={t("yourPhonePlaceholder")}
                              dir="ltr"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="inq-notes">{t("yourNotes")}</Label>
                          <Input
                            id="inq-notes"
                            value={form.notes}
                            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                            placeholder={t("yourNotesPlaceholder")}
                          />
                        </div>
                        <Button
                          type="submit"
                          size="lg"
                          className="w-full gap-2"
                          disabled={isPending || !form.clientName.trim()}
                        >
                          <Send className="w-4 h-4" />
                          {isPending ? t("submittingInquiry") : t("submitInquiry")}
                        </Button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
