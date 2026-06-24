import React, { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useGate } from "@/lib/gate";
import { VISUALIZER_OPTIONS, VisualizerOption, ROOM_BLANK } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, Save, RotateCcw, ImageIcon } from "lucide-react";

type Group = "marble" | "paint" | "lighting";

export function VisualizerSection() {
  const { t, lang } = useI18n();
  const gate = useGate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<Group, VisualizerOption | null>>({
    marble: null,
    paint: null,
    lighting: null,
  });
  const bi = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const choose = (group: Group, opt: VisualizerOption) =>
    setSelected((s) => ({ ...s, [group]: s[group]?.key === opt.key ? null : opt }));

  const reset = () => setSelected({ marble: null, paint: null, lighting: null });

  const groups: Group[] = ["marble", "paint", "lighting"];
  const groupLabel: Record<Group, string> = {
    marble: t("marble"),
    paint: t("paint"),
    lighting: t("lighting"),
  };

  return (
    <section id="visualizer" className="container mx-auto px-6 py-20 scroll-mt-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("visualizerHeading")}</h2>
        <p className="text-muted-foreground">{t("visualizerTagline")}</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        {/* Preview */}
        <Card className="lg:col-span-3 overflow-hidden p-0">
          <div className="relative aspect-video bg-secondary flex items-center justify-center">
            {image ? (
              <>
                <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                {groups.map((g) =>
                  selected[g] ? (
                    <div key={g} className="absolute inset-0 pointer-events-none" style={selected[g]!.css} />
                  ) : null,
                )}
                <span className="absolute top-3 start-3 rounded-full bg-background/80 backdrop-blur px-3 py-1 text-xs font-medium">
                  {t("instantPreview")}
                </span>
              </>
            ) : (
              <div className="text-center text-muted-foreground p-8">
                <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">{t("uploadHint")}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Controls */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onUpload} />
            <Button className="gap-2" onClick={() => fileRef.current?.click()}>
              <Upload className="w-4 h-4" />
              {t("uploadPhoto")}
            </Button>
            <Button variant="outline" onClick={() => setImage(ROOM_BLANK)}>
              {t("useSample")}
            </Button>
          </div>

          {groups.map((g) => (
            <div key={g}>
              <div className="text-sm font-semibold mb-2">{groupLabel[g]}</div>
              <div className="flex flex-wrap gap-2">
                {VISUALIZER_OPTIONS.filter((o) => o.group === g).map((o) => {
                  const isActive = selected[g]?.key === o.key;
                  return (
                    <button
                      key={o.key}
                      onClick={() => choose(g, o)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      {bi(o.label)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="gap-2" onClick={reset}>
              <RotateCcw className="w-4 h-4" />
              {t("reset")}
            </Button>
            <Button className="gap-2 flex-1" onClick={() => gate()}>
              <Save className="w-4 h-4" />
              {t("saveDesign")}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
