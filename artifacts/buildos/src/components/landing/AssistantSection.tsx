import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useGate } from "@/lib/gate";
import { FINISH_TIERS, calculateBuild } from "@/lib/content";
import { formatCurrency } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, User, Send, Save, UserCog } from "lucide-react";
import { FadeUp } from "./motion";

interface Msg {
  role: "user" | "assistant";
  text: string;
  showSave?: boolean;
}

function answer(text: string, lang: "ar" | "en"): { text: string; showSave: boolean } {
  const areaMatch = text.match(/(\d{2,5})/);
  const area = areaMatch ? Number(areaMatch[1]) : null;

  const isFacade = /واجهة|facade|تجديد|renovat/i.test(text);
  const isFinish = /تشطيب|finish|شقة|apartment/i.test(text);
  const isVilla = /فيلا|villa|بناء|build|بيت|house/i.test(text);

  const nf = new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US");

  if (area) {
    if (isFinish) {
      const r = calculateBuild({ area, floors: 1, costPerM2: FINISH_TIERS[1].costPerM2 });
      return {
        showSave: true,
        text:
          lang === "ar"
            ? `تشطيب مساحة ${nf.format(area)} م² بمستوى قياسي يكلّف تقريباً ${formatCurrency(r.cost, lang)}، خلال حوالي ${nf.format(Math.max(2, Math.round(area / 120)))} شهر. تشمل الدهانات والأرضيات والكهرباء والسباكة. تبي نفصّلها لك؟`
            : `Finishing ${nf.format(area)} m² at standard level costs about ${formatCurrency(r.cost, lang)}, in roughly ${nf.format(Math.max(2, Math.round(area / 120)))} months — including paint, flooring, electrical and plumbing. Want a detailed breakdown?`,
      };
    }
    if (isVilla) {
      const r = calculateBuild({ area, floors: 2, costPerM2: FINISH_TIERS[2].costPerM2 });
      return {
        showSave: true,
        text:
          lang === "ar"
            ? `فيلا بمساحة ${nf.format(area)} م² (دورين، تشطيب فاخر) تكلّف تقريباً ${formatCurrency(r.cost, lang)}. المواد المقدّرة: ${nf.format(r.cement)} طن أسمنت و${nf.format(r.steel)} طن حديد، ومدة التنفيذ حوالي ${nf.format(r.months)} شهر.`
            : `A ${nf.format(area)} m² villa (2 floors, premium finish) costs about ${formatCurrency(r.cost, lang)}. Estimated materials: ${nf.format(r.cement)} tons cement, ${nf.format(r.steel)} tons steel, over roughly ${nf.format(r.months)} months.`,
      };
    }
  }

  if (isFacade) {
    return {
      showSave: true,
      text:
        lang === "ar"
          ? "تجديد الواجهة يبدأ عادةً من 9,000 ريال ويعتمد على المساحة ونوع الكسوة (حجر، زجاج، كلادينج). أرسل لي مساحة الواجهة لتقدير أدق."
          : "Facade renovation typically starts from SAR 9,000 and depends on area and cladding type (stone, glass, ACP). Share the facade area for a closer estimate.",
    };
  }

  return {
    showSave: false,
    text:
      lang === "ar"
        ? "أقدر أساعدك بتقدير تكلفة البناء أو التشطيب أو التجديد. اكتب لي المساحة ونوع المشروع — مثلاً «فيلا 350 متر» أو «تشطيب شقة 200 متر»."
        : "I can help estimate building, finishing, or renovation costs. Tell me the area and project type — e.g. \"350 m² villa\" or \"finish a 200 m² apartment\".",
  };
}

export function AssistantSection() {
  const { t, lang } = useI18n();
  const gate = useGate();
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{ role: "assistant", text: t("assistantWelcome") }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const submit = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text) return;
    const a = answer(text, lang);
    setMessages((m) => [
      ...m,
      { role: "user", text },
      { role: "assistant", text: a.text, showSave: a.showSave },
    ]);
    setInput("");
  };

  const suggestions = [t("suggestion1"), t("suggestion2"), t("suggestion3")];

  return (
    <section id="assistant" className="border-y border-border py-16 scroll-mt-16"
      style={{ background: "hsl(var(--card))" }}
    >
      <div className="px-8 xl:px-12 max-w-3xl">
        <FadeUp className="mb-8">
          <p className="text-xs text-primary font-medium uppercase tracking-widest mb-1">
            {lang === "ar" ? "المساعد الذكي" : "AI Assistant"}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("assistantHeading")}</h2>
          <p className="text-muted-foreground mt-2">{t("assistantTagline")}</p>
        </FadeUp>

        <FadeUp delay={0.15}>
          <Card className="flex flex-col h-[28rem] overflow-hidden bg-secondary/30 border-border">
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        m.role === "user" ? "bg-secondary" : "bg-primary/15 border border-primary/20"
                      }`}
                    >
                      {m.role === "user" ? (
                        <User className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Bot className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <div className={`max-w-[80%] ${m.role === "user" ? "text-end" : ""}`}>
                      <div
                        className={`inline-block rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          m.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-foreground border border-border"
                        }`}
                      >
                        {m.text}
                      </div>
                      {m.showSave && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2, duration: 0.3 }}
                          className="mt-2 flex flex-wrap gap-2"
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-border hover:border-primary/50"
                            onClick={() => gate(() => setLocation("/app/projects"), "/app/projects")}
                          >
                            <Save className="w-3.5 h-3.5" />
                            {t("saveProject")}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-border hover:border-primary/50"
                            onClick={() => gate(() => setLocation("/app/services"), "/app/services")}
                          >
                            <UserCog className="w-3.5 h-3.5" />
                            {t("contactEngineer")}
                          </Button>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="border-t border-border p-3 space-y-2 bg-secondary/20">
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <motion.button
                    key={s}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => submit(s)}
                    className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
              <form
                className="flex gap-2"
                onSubmit={(e) => { e.preventDefault(); submit(); }}
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("assistantPlaceholder")}
                  className="bg-secondary/60 border-border focus:border-primary/50"
                />
                <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}>
                  <Button type="submit" size="icon" className="shrink-0 shadow-md shadow-primary/20">
                    <Send className="w-4 h-4" />
                  </Button>
                </motion.div>
              </form>
            </div>
          </Card>
        </FadeUp>
      </div>
    </section>
  );
}
