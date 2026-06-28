import React, { useRef } from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { SHOWCASE_PROJECTS } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { FadeUp } from "./motion";

const COMPLETED_LABEL = { ar: "مكتمل", en: "Completed" };

export function ProjectsShowcaseSection() {
  const { t, lang, dir } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);

  const bi = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);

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
    <section id="projects" className="py-16 scroll-mt-16">
      <div className="px-8 xl:px-12">
        <FadeUp className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs text-primary font-medium uppercase tracking-widest mb-1">
              {lang === "ar" ? "مشاريعنا" : "Our Work"}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t("projectsHeading")}</h2>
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

      {/* Horizontal scroll carousel */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-4 px-8 xl:px-12"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {SHOWCASE_PROJECTS.map((p, i) => (
          <motion.div
            key={p.key}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="shrink-0 w-[260px] group"
          >
            <div className="relative rounded-xl overflow-hidden aspect-[3/4] bg-secondary">
              {/* Project image */}
              <img
                src={p.afterImage}
                alt={bi(p.title)}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[hsl(222_47%_6%/0.85)]" />

              {/* Completed badge */}
              <div className="absolute top-3 start-3">
                <Badge className="bg-primary/90 text-primary-foreground text-[11px] font-semibold border-0 shadow-md">
                  {lang === "ar" ? COMPLETED_LABEL.ar : COMPLETED_LABEL.en}
                </Badge>
              </div>

              {/* Bottom info */}
              <div className="absolute bottom-0 inset-x-0 p-4">
                <h3 className="font-semibold text-white text-sm leading-snug mb-1.5">
                  {bi(p.title)}
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-white/80 font-medium">
                    {bi(p.type)}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-white/60">
                    <MapPin className="w-3 h-3" />
                    {bi(p.location)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
