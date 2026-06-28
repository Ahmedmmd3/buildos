import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useGate } from "@/lib/gate";
import { ROOM_BLANK } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Save, Sparkles, Check } from "lucide-react";
import { FadeUp, SlideLeft, SlideRight } from "./motion";

type MaterialKey = "none" | "marble" | "terracotta" | "wood" | "paint" | "warmLight";

const MATERIALS: {
  key: MaterialKey;
  labelKey: string;
  color: string;
  blendMode: string;
  opacity: number;
  emoji: string;
}[] = [
  { key: "none",       labelKey: "none",      color: "transparent",   blendMode: "normal",   opacity: 0,    emoji: "✕"  },
  { key: "marble",     labelKey: "marble",     color: "#e8e4df",       blendMode: "multiply", opacity: 0.55, emoji: "⬜" },
  { key: "terracotta", labelKey: "terracotta", color: "#c1694f",       blendMode: "multiply", opacity: 0.42, emoji: "🟫" },
  { key: "wood",       labelKey: "wood",       color: "#a0724a",       blendMode: "multiply", opacity: 0.38, emoji: "🪵" },
  { key: "paint",      labelKey: "paint",      color: "#2d4a7a",       blendMode: "multiply", opacity: 0.40, emoji: "🔵" },
  { key: "warmLight",  labelKey: "warmLight",  color: "#f5c842",       blendMode: "screen",   opacity: 0.28, emoji: "💡" },
];

export function VisualizerSection() {
  const { t } = useI18n();
  const gate = useGate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [imgSrc, setImgSrc] = useState<string>(ROOM_BLANK);
  const [material, setMaterial] = useState<MaterialKey>("none");
  const [saved, setSaved] = useState(false);

  const current = MATERIALS.find((m) => m.key === material)!;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    setMaterial("none");
    setSaved(false);
  };

  const handleSave = () => {
    gate(() => setSaved(true));
  };

  return (
    <section id="visualizer" className="py-16 scroll-mt-16 px-8 xl:px-12">
      <FadeUp className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary mb-3">
          <Sparkles className="w-4 h-4" />
          {t("instantPreview")}
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("visualizerHeading")}</h2>
        <p className="text-muted-foreground mt-2">{t("visualizerTagline")}</p>
      </FadeUp>

      <div className="grid lg:grid-cols-5 gap-6 items-start max-w-5xl">
        {/* Preview canvas */}
        <SlideLeft className="lg:col-span-3">
          <div className="relative rounded-2xl overflow-hidden border border-border shadow-xl aspect-[4/3] bg-secondary">
            <img
              src={imgSrc}
              alt="Room preview"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <AnimatePresence>
              {material !== "none" && (
                <motion.div
                  key={material}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: current.opacity }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: current.color,
                    mixBlendMode: current.blendMode as React.CSSProperties["mixBlendMode"],
                  }}
                />
              )}
            </AnimatePresence>
            {material !== "none" && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="absolute top-3 start-3">
                <Badge className="gap-1.5 shadow-md bg-primary text-primary-foreground border-0">
                  <Sparkles className="w-3 h-3" />
                  {t(current.labelKey as any)}
                </Badge>
              </motion.div>
            )}
            <button
              onClick={() => inputRef.current?.click()}
              className="absolute bottom-3 end-3 rounded-lg bg-card/90 backdrop-blur-sm border border-border px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 hover:bg-card transition-colors text-foreground"
            >
              <Upload className="w-3.5 h-3.5" />
              {t("uploadYourPhoto")}
            </button>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </div>
        </SlideLeft>

        {/* Controls */}
        <SlideRight className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">{t("finishLevel")}</p>
            <div className="grid grid-cols-3 gap-2">
              {MATERIALS.map((m) => (
                <motion.button
                  key={m.key}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { setMaterial(m.key); setSaved(false); }}
                  className={`rounded-lg border p-2.5 text-xs font-medium flex flex-col items-center gap-1 transition-colors ${
                    material === m.key
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="text-lg leading-none">{m.emoji}</span>
                  <span>{t(m.labelKey as any)}</span>
                  {material === m.key && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center"
                    >
                      <Check className="w-2.5 h-2.5" />
                    </motion.span>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">{t("uploadPhoto")}</p>
            <Button variant="outline" className="w-full gap-2 border-border hover:border-primary/50" onClick={() => inputRef.current?.click()}>
              <Upload className="w-4 h-4" />
              {t("uploadYourPhoto")}
            </Button>
            <button
              className="w-full text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors"
              onClick={() => { setImgSrc(ROOM_BLANK); setMaterial("none"); setSaved(false); }}
            >
              {t("orUseSample")}
            </button>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
            <p className="text-xs text-muted-foreground">{t("visualizerSaveHint")}</p>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Button className="w-full gap-2" onClick={handleSave} variant={saved ? "secondary" : "default"}>
                {saved ? (
                  <><Check className="w-4 h-4" />{t("added")}</>
                ) : (
                  <><Save className="w-4 h-4" />{t("saveDesign")}</>
                )}
              </Button>
            </motion.div>
          </div>
        </SlideRight>
      </div>
    </section>
  );
}
