import React from "react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { motion } from "framer-motion";

const PLATFORM_LINKS = [
  { id: "services",   labelKey: "footerServices" },
  { id: "store",      labelKey: "footerStore" },
  { id: "calculator", labelKey: "footerCalculator" },
  { id: "visualizer", labelKey: "instantPreview" },
] as const;

const COMPANY_LINKS = [
  { id: "suppliers", labelKey: "suppliers" },
  { id: "projects",  labelKey: "projects" },
  { id: "assistant", labelKey: "assistantHeading" },
] as const;

export function PublicFooter() {
  const { t } = useI18n();

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <footer className="border-t border-border" style={{ background: "hsl(var(--card))" }}>
      <div className="px-8 xl:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <svg viewBox="0 0 20 20" className="w-4 h-4 fill-primary-foreground">
                  <path d="M10 2 L18 7 L18 13 L10 18 L2 13 L2 7 Z" fillOpacity="0.3" />
                  <path d="M10 5 L15 8 L15 12 L10 15 L5 12 L5 8 Z" />
                </svg>
              </div>
              <motion.div
                className="text-xl font-bold text-foreground cursor-pointer"
                whileHover={{ opacity: 0.8 }}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                {t("brandName")}
              </motion.div>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              {t("footerTagline")}
            </p>
          </div>

          {/* Platform links */}
          <div>
            <p className="text-sm font-semibold mb-4 text-foreground">{t("footerPlatform")}</p>
            <ul className="space-y-2.5">
              {PLATFORM_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => scrollTo(l.id)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t(l.labelKey as any)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <p className="text-sm font-semibold mb-4 text-foreground">{t("footerCompany")}</p>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => scrollTo(l.id)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t(l.labelKey as any)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {t("brandName")} · {t("footerRights")}
          </p>
          <div className="flex gap-4">
            <Link href="/privacy">
              <span className="text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                {t("footerPrivacy")}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
