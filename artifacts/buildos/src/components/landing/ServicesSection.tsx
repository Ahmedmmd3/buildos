import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useGate } from "@/lib/gate";
import { useCreateServiceRequest } from "@workspace/api-client-react";
import { SERVICES, ServiceContent } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Clock, ArrowUpRight, Send, LogIn } from "lucide-react";
import * as Icons from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";
import { useToast } from "@/hooks/use-toast";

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
  const { t, lang } = useI18n();
  const gate = useGate();
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const { mutate: createRequest, isPending } = useCreateServiceRequest();

  const [active, setActive] = useState<ServiceContent | null>(null);
  const [form, setForm] = useState<InquiryForm>({ clientName: "", phone: "", notes: "" });
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  const bi = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);

  const openDialog = (s: ServiceContent) => {
    setActive(s);
    setShowSignInPrompt(false);
    setForm({ clientName: user?.name ?? "", phone: "", notes: "" });
  };

  const closeDialog = () => {
    setActive(null);
    setShowSignInPrompt(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName.trim()) return;

    if (!isAuthenticated) {
      setShowSignInPrompt(true);
      return;
    }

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

  return (
    <section id="services" className="container mx-auto px-6 py-20 scroll-mt-20">
      <FadeUp className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="font-display text-3xl md:text-5xl font-bold mb-4 tracking-tight">{t("servicesHeading")}</h2>
        <p className="text-muted-foreground">{t("servicesTagline")}</p>
      </FadeUp>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SERVICES.map((s) => (
          <StaggerItem key={s.key}>
            <Card
              className="group hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer h-full"
              onClick={() => openDialog(s)}
            >
              <CardHeader>
                <motion.div
                  className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2"
                  whileHover={{ scale: 1.12, backgroundColor: "hsl(var(--primary)/0.2)" }}
                  transition={{ duration: 0.2 }}
                >
                  <ServiceIcon name={s.icon} className="w-6 h-6 text-primary" />
                </motion.div>
                <CardTitle className="text-lg flex items-center justify-between gap-2">
                  {bi(s.name)}
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground min-h-[3rem]">{bi(s.desc)}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("startingFrom")}{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(s.priceFrom, lang)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {bi(s.duration)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerGrid>

      {/* Service detail + inquiry dialog */}
      <Dialog open={!!active} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {active && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <ServiceIcon name={active.icon} className="w-6 h-6 text-primary" />
                  </div>
                  <DialogTitle className="text-2xl">{bi(active.name)}</DialogTitle>
                </div>
              </DialogHeader>

              <div className="space-y-5">
                {/* Service info */}
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">{t("about")}</h4>
                  <p className="text-sm leading-relaxed">{bi(active.longDesc)}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-muted-foreground">{t("startingFrom")}</div>
                    <div className="text-lg font-bold text-primary">{formatCurrency(active.priceFrom, lang)}</div>
                  </div>
                  <div className="rounded-lg border border-border p-3">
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

                {/* Inquiry form */}
                <div className="rounded-xl border border-border bg-card/60 p-5 space-y-4">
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
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                          <LogIn className="w-6 h-6 text-primary" />
                        </div>
                        <p className="font-medium">{t("signInToSubmit")}</p>
                        <p className="text-sm text-muted-foreground">{t("signInToSubmitDesc")}</p>
                        <div className="flex flex-col sm:flex-row gap-2 justify-center">
                          <Button onClick={() => setLocation("/login")} className="gap-2">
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
