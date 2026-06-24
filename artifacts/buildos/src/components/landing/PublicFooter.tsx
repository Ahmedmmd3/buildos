import React from "react";
import { useI18n } from "@/lib/i18n";

export function PublicFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border bg-card/40 mt-24">
      <div className="container mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-center md:text-start">
          <div className="text-xl font-bold text-primary">{t("brandName")}</div>
          <p className="text-sm text-muted-foreground mt-1">{t("footerTagline")}</p>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {t("brandName")} · {t("footerRights")}
        </p>
      </div>
    </footer>
  );
}
