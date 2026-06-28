import React, { useState, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { SHOWCASE_PROJECTS, ShowcaseProject } from "@/lib/content";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import { FadeUp, StaggerGrid, StaggerItem } from "./motion";

function BeforeAfter({ project }: { project: ShowcaseProject }) {
  const { t, lang } = useI18n();
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const bi = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);

  const move = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, pct)));
  };

  const afterLabel = t("after");
  const beforeLabel = t("before");

  return (
    <Card className="overflow-hidden p-0">
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={`${bi(project.title)} — ${beforeLabel} / ${afterLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        className="relative aspect-[4/3] select-none cursor-ew-resize overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onMouseMove={(e) => e.buttons === 1 && move(e.clientX)}
        onMouseDown={(e) => move(e.clientX)}
        onTouchMove={(e) => move(e.touches[0].clientX)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
          else if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
          else if (e.key === "Home") setPos(0);
          else if (e.key === "End") setPos(100);
        }}
      >
        <img
          src={project.afterImage}
          alt={`${bi(project.title)} — ${afterLabel}`}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />
        <Badge className="absolute top-2 end-2 z-20">{afterLabel}</Badge>

        <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
          <img
            src={project.beforeImage}
            alt={`${bi(project.title)} — ${beforeLabel}`}
            className="absolute inset-0 h-full object-cover max-w-none"
            style={{ width: ref.current?.offsetWidth ?? "100%" }}
            draggable={false}
          />
          <Badge variant="secondary" className="absolute top-2 start-2 z-20">{beforeLabel}</Badge>
        </div>

        <div className="absolute top-0 bottom-0 z-10 w-0.5 bg-white shadow-lg" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-primary text-xs font-bold">
            ⇄
          </div>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold">{bi(project.title)}</h3>
        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
          <Badge variant="outline">{bi(project.type)}</Badge>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {bi(project.location)}
          </span>
        </div>
      </div>
    </Card>
  );
}

export function ProjectsShowcaseSection() {
  const { t } = useI18n();
  return (
    <section id="projects" className="container mx-auto px-6 py-20 scroll-mt-20">
      <FadeUp className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="font-display text-3xl md:text-5xl font-bold mb-4 tracking-tight">{t("projectsHeading")}</h2>
        <p className="text-muted-foreground">{t("projectsTagline")}</p>
      </FadeUp>
      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SHOWCASE_PROJECTS.map((p) => (
          <StaggerItem key={p.key}>
            <BeforeAfter project={p} />
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}
