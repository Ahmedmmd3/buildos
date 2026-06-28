import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useGate, GATE_PENDING_KEY } from "@/lib/gate";
import { useToast } from "@/hooks/use-toast";
import { ROOM_BLANK } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Save, Sparkles, Check } from "lucide-react";
import { FadeUp, SlideLeft, SlideRight } from "./motion";

type MaterialKey = "none" | "marble" | "terracotta" | "wood" | "paint" | "warmLight";

/* ── Texture definitions ─────────────────────────────────────────────────── */

interface Material {
  key: MaterialKey;
  labelKey: string;
  emoji: string;
  /** Thumbnail gradient shown on selector button */
  thumbnail: string;
  /** Full overlay applied on the preview image */
  overlay: React.CSSProperties;
}

const MATERIALS: Material[] = [
  {
    key: "none",
    labelKey: "none",
    emoji: "✕",
    thumbnail: "transparent",
    overlay: {},
  },
  {
    key: "marble",
    labelKey: "marble",
    emoji: "🔲",
    thumbnail: `
      linear-gradient(105deg,
        #f5f2ee 0%, #ede9e3 20%,
        rgba(180,175,170,0.7) 21%, #f0ece6 22%,
        #e8e3dc 45%,
        rgba(160,155,148,0.5) 46%, #ece8e2 47%,
        #f2eee8 70%,
        rgba(190,185,178,0.6) 71%, #ede9e3 72%,
        #e5e0d8 100%
      )
    `,
    overlay: {
      backgroundImage: `
        repeating-linear-gradient(
          108deg,
          transparent 0px, transparent 18px,
          rgba(150,145,138,0.35) 18px, rgba(150,145,138,0.35) 20px,
          transparent 20px, transparent 38px,
          rgba(180,175,170,0.20) 38px, rgba(180,175,170,0.20) 39px,
          transparent 39px, transparent 60px
        ),
        repeating-linear-gradient(
          72deg,
          transparent 0px, transparent 30px,
          rgba(140,135,128,0.18) 30px, rgba(140,135,128,0.18) 31px,
          transparent 31px, transparent 55px
        ),
        linear-gradient(135deg, #f5f1ec 0%, #e8e3dc 30%, #efeae4 55%, #ddd8d0 75%, #eae5de 100%)
      `,
      mixBlendMode: "multiply" as React.CSSProperties["mixBlendMode"],
      opacity: 0.78,
    },
  },
  {
    key: "terracotta",
    labelKey: "terracotta",
    emoji: "🟫",
    thumbnail: `
      repeating-linear-gradient(
        0deg,
        rgba(140,60,35,0.3) 0px, rgba(140,60,35,0.3) 1px,
        transparent 1px, transparent 24px
      ),
      repeating-linear-gradient(
        90deg,
        rgba(140,60,35,0.2) 0px, rgba(140,60,35,0.2) 1px,
        transparent 1px, transparent 48px
      ),
      linear-gradient(135deg, #c1694f, #a85640)
    `,
    overlay: {
      backgroundImage: `
        repeating-linear-gradient(
          0deg,
          rgba(100,40,20,0.18) 0px, transparent 2px, transparent 24px, rgba(100,40,20,0.12) 24px, transparent 26px, transparent 48px
        ),
        repeating-linear-gradient(
          90deg,
          rgba(100,40,20,0.12) 0px, transparent 1px, transparent 46px, rgba(100,40,20,0.08) 46px, transparent 47px, transparent 94px
        ),
        linear-gradient(135deg, #c8705a 0%, #b05c44 40%, #c1694f 70%, #a85540 100%)
      `,
      mixBlendMode: "multiply" as React.CSSProperties["mixBlendMode"],
      opacity: 0.52,
    },
  },
  {
    key: "wood",
    labelKey: "wood",
    emoji: "🪵",
    thumbnail: `
      repeating-linear-gradient(
        182deg,
        rgba(80,45,10,0.22) 0px, rgba(80,45,10,0.08) 2px,
        transparent 3px, transparent 7px,
        rgba(110,65,20,0.15) 8px, transparent 9px, transparent 14px,
        rgba(70,38,8,0.10) 15px, transparent 16px, transparent 22px
      ),
      linear-gradient(180deg, #c49a6c 0%, #a07840 30%, #b8874f 55%, #966c35 80%, #aa7d48 100%)
    `,
    overlay: {
      backgroundImage: `
        repeating-linear-gradient(
          183deg,
          rgba(60,30,5,0.20) 0px, rgba(60,30,5,0.06) 1px,
          transparent 2px, transparent 6px,
          rgba(90,52,15,0.14) 7px, rgba(90,52,15,0.04) 8px,
          transparent 9px, transparent 14px,
          rgba(50,25,5,0.10) 15px, transparent 16px, transparent 22px,
          rgba(80,48,12,0.08) 23px, transparent 24px, transparent 30px
        ),
        repeating-linear-gradient(
          177deg,
          transparent 0px, transparent 45px,
          rgba(70,40,10,0.08) 46px, transparent 47px, transparent 90px
        ),
        linear-gradient(180deg, #c49a6c 0%, #9e7438 25%, #b8874f 50%, #946832 75%, #ab7c46 100%)
      `,
      mixBlendMode: "multiply" as React.CSSProperties["mixBlendMode"],
      opacity: 0.72,
    },
  },
  {
    key: "paint",
    labelKey: "paint",
    emoji: "🔵",
    thumbnail: `linear-gradient(135deg, #3a5a8a 0%, #2d4a7a 50%, #4a6a9a 100%)`,
    overlay: {
      backgroundImage: `linear-gradient(135deg, #3a5a8a 0%, #2a4270 40%, #3d5e8e 70%, #253c68 100%)`,
      mixBlendMode: "multiply" as React.CSSProperties["mixBlendMode"],
      opacity: 0.45,
    },
  },
  {
    key: "warmLight",
    labelKey: "warmLight",
    emoji: "💡",
    thumbnail: `radial-gradient(circle at 40% 40%, #fff5cc 0%, #f5c842 55%, #d4980a 100%)`,
    overlay: {
      backgroundImage: `radial-gradient(ellipse at 35% 35%, rgba(255,248,200,0.9) 0%, rgba(245,200,66,0.7) 40%, rgba(212,152,10,0.4) 75%, transparent 100%)`,
      mixBlendMode: "screen" as React.CSSProperties["mixBlendMode"],
      opacity: 0.45,
    },
  },
];

/* ── Thumbnail swatch component ─────────────────────────────────────────── */
function MaterialSwatch({ material }: { material: Material }) {
  if (material.key === "none") {
    return (
      <div className="w-full h-10 rounded-md border-2 border-dashed border-muted-foreground/40 flex items-center justify-center">
        <span className="text-muted-foreground text-xs">✕</span>
      </div>
    );
  }
  return (
    <div
      className="w-full h-10 rounded-md border border-border overflow-hidden"
      style={{ background: material.thumbnail }}
    />
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */
export function VisualizerSection() {
  const { t } = useI18n();
  const gate = useGate();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [imgSrc, setImgSrc] = useState<string>(ROOM_BLANK);
  const [material, setMaterial] = useState<MaterialKey>("none");
  const [saved, setSaved] = useState(false);

  const current = MATERIALS.find((m) => m.key === material)!;

  useEffect(() => {
    const pending = localStorage.getItem(GATE_PENDING_KEY);
    if (pending === "save_design") {
      localStorage.removeItem(GATE_PENDING_KEY);
      setSaved(true);
      toast({ title: t("designSaved"), description: t("designSavedDesc") });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    setMaterial("none");
    setSaved(false);
  };

  const handleSave = () => {
    gate(
      () => {
        setSaved(true);
        toast({ title: t("designSaved"), description: t("designSavedDesc") });
      },
      "/#visualizer",
      "save_design",
    );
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

        {/* ── Preview canvas ── */}
        <SlideLeft className="lg:col-span-3">
          <div className="relative rounded-2xl overflow-hidden border border-border shadow-xl aspect-[4/3] bg-secondary">
            <img
              src={imgSrc}
              alt="Room preview"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Texture overlay */}
            <AnimatePresence>
              {material !== "none" && (
                <motion.div
                  key={material}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: "easeInOut" }}
                  className="absolute inset-0 pointer-events-none"
                  style={current.overlay}
                />
              )}
            </AnimatePresence>

            {/* Active material badge */}
            {material !== "none" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-3 start-3"
              >
                <Badge className="gap-1.5 shadow-md bg-primary text-primary-foreground border-0">
                  <Sparkles className="w-3 h-3" />
                  {t(current.labelKey as any)}
                </Badge>
              </motion.div>
            )}

            {/* Swatch preview in corner */}
            {material !== "none" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute bottom-12 start-3"
              >
                <div
                  className="w-12 h-12 rounded-lg border-2 border-white/30 shadow-lg"
                  style={{ background: current.thumbnail }}
                  title={t(current.labelKey as any)}
                />
              </motion.div>
            )}

            {/* Upload button */}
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

        {/* ── Controls ── */}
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
                  className={`rounded-lg border p-2 text-xs font-medium flex flex-col items-center gap-1.5 transition-colors ${
                    material === m.key
                      ? "border-primary bg-primary/15 text-primary ring-1 ring-primary/30"
                      : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <MaterialSwatch material={m} />
                  <span className="leading-none">{t(m.labelKey as any)}</span>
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
            <Button
              variant="outline"
              className="w-full gap-2 border-border hover:border-primary/50"
              onClick={() => inputRef.current?.click()}
            >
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
              <Button
                className="w-full gap-2"
                onClick={handleSave}
                variant={saved ? "secondary" : "default"}
              >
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
