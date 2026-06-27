import React from "react";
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
    <footer className="border-t border-border bg-card/40">
      <div className="container mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div className="space-y-3">
            <motion.div
              className="text-2xl font-bold text-primary cursor-pointer"
              whileHover={{ scale: 1.04 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              {t("brandName")}
            </motion.div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              {t("footerTagline")}
            </p>
            <div className="flex gap-2 pt-1">
              {["🏗️", "🔧", "📐", "🤖"].map((e) => (
                <span key={e} className="text-xl">{e}</span>
              ))}
            </div>
          </div>

          {/* Platform links */}
          <div>
            <p className="text-sm font-semibold mb-4">{t("footerPlatform")}</p>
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
            <p className="text-sm font-semibold mb-4">{t("footerCompany")}</p>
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
              <li>
                <span className="text-sm text-muted-foreground">{t("footerContact")}: hello@buildos.sa</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {t("brandName")} · {t("footerRights")}
          </p>
          <div className="flex gap-4">
            <span className="text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
              {t("footerPrivacy")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
