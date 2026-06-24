import React from "react";
import { useI18n } from "@/lib/i18n";
import { useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant, riskLabel } from "@/lib/labels";
import { MapPin, User } from "lucide-react";

export default function Projects() {
  const { t, lang } = useI18n();
  const { data: projects, isLoading } = useListProjects();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("projects")}</h1>
        <p className="text-muted-foreground mt-1">{t("projectsSubtitle")}</p>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-12">{t("loading")}</div>
      ) : !projects?.length ? (
        <div className="text-center text-muted-foreground py-12">{t("noData")}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Card key={p.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg leading-snug">
                    {lang === "ar" ? p.nameAr : p.nameEn}
                  </CardTitle>
                  <Badge variant={statusVariant(p.status)}>
                    {statusLabel(p.status, lang)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 flex-1">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {lang === "ar" ? p.descriptionAr : p.descriptionEn}
                </p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("progress")}</span>
                    <span className="font-medium">{p.progress}%</span>
                  </div>
                  <Progress value={p.progress} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-muted-foreground">{t("budget")}</div>
                    <div className="font-medium">{formatCurrency(p.budget, lang)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">{t("spent")}</div>
                    <div className="font-medium">{formatCurrency(p.spent, lang)}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground border-t border-border pt-3 mt-auto">
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    {p.clientName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {p.location}
                  </span>
                </div>
                {p.riskLevel && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">{t("risk")}: </span>
                    <span className="font-medium">{riskLabel(p.riskLevel, lang)}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
