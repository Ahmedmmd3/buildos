import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import {
  useListServiceTypes,
  useListServiceRequests,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import { Check, Circle, ChevronDown, ChevronUp } from "lucide-react";
import * as Icons from "lucide-react";

const TRACK_STEPS = [
  { key: "pending",     labelKey: "trackPending" },
  { key: "reviewing",   labelKey: "trackReviewing" },
  { key: "approved",    labelKey: "trackApproved" },
  { key: "in_progress", labelKey: "trackInProgress" },
  { key: "completed",   labelKey: "trackCompleted" },
] as const;

function stepIndex(status: string) {
  const idx = TRACK_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

function TrackingTimeline({ status }: { status: string }) {
  const { t, dir } = useI18n();
  const current = stepIndex(status);
  return (
    <div className="flex items-center gap-0 pt-2">
      {TRACK_STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
              <motion.div
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                  done ? "bg-primary border-primary text-primary-foreground" :
                  active ? "border-primary bg-primary/10 text-primary" :
                  "border-border bg-secondary text-muted-foreground"
                }`}
                initial={false}
                animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                transition={{ duration: 0.4, repeat: active ? Infinity : 0, repeatDelay: 2 }}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-2.5 h-2.5 fill-current opacity-40" />}
              </motion.div>
              <span className={`text-[10px] text-center leading-tight max-w-[56px] ${active ? "text-primary font-medium" : done ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                {t(step.labelKey as any)}
              </span>
            </div>
            {i < TRACK_STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mb-4 transition-colors ${i < current ? "bg-primary" : "bg-border"}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function ServiceIcon({ name }: { name: string }) {
  const map: Record<string, React.ComponentType<{ className?: string }>> = {
    ruler: Icons.Ruler,
    "building-2": Icons.Building2,
    sofa: Icons.Sofa,
    "panels-top-left": Icons.PanelsTopLeft,
    plug: Icons.Plug,
    "hard-hat": Icons.HardHat,
    "clipboard-list": Icons.ClipboardList,
  };
  const Cmp = map[name] ?? Icons.Wrench;
  return <Cmp className="w-6 h-6 text-primary" />;
}

function ServiceRequestCard({ r }: { r: { id: number; titleEn: string; titleAr: string; serviceType: string; budget?: number | null; assignedEngineer?: string | null; status: string; createdAt?: string | null } }) {
  const { t, lang } = useI18n();
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-semibold">{lang === "ar" ? r.titleAr : r.titleEn}</p>
            <p className="text-sm text-muted-foreground">{r.serviceType}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant(r.status)}>{statusLabel(r.status, lang)}</Badge>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 text-sm gap-2">
          {r.budget && (
            <div>
              <span className="text-muted-foreground">{t("budget")}: </span>
              <span className="font-medium">{formatCurrency(r.budget, lang)}</span>
            </div>
          )}
          {r.assignedEngineer && (
            <div>
              <span className="text-muted-foreground">{t("engineer")}: </span>
              <span className="font-medium">{r.assignedEngineer}</span>
            </div>
          )}
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              key="timeline"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2 font-medium">{t("trackingTitle")}</p>
                <TrackingTimeline status={r.status} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

export default function Services() {
  const { t, lang } = useI18n();
  const { data: types } = useListServiceTypes();
  const { data: requests } = useListServiceRequests();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("services")}</h1>
        <p className="text-muted-foreground mt-1">{t("servicesSubtitle")}</p>
      </div>

      <Tabs defaultValue="requests">
        <TabsList>
          <TabsTrigger value="requests">{t("myRequests")}</TabsTrigger>
          <TabsTrigger value="catalog">{t("availableServices")}</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="mt-4">
          {requests?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests.map((r) => (
                <ServiceRequestCard key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-16">{t("noData")}</div>
          )}
        </TabsContent>

        <TabsContent value="catalog" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {types?.map((s) => (
              <Card key={s.id}>
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                    <ServiceIcon name={s.icon} />
                  </div>
                  <CardTitle className="text-lg">{lang === "ar" ? s.nameAr : s.nameEn}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground min-h-[2.5rem]">
                    {lang === "ar" ? s.descriptionAr : s.descriptionEn}
                  </p>
                  <Button variant="outline" className="w-full">{t("requestService")}</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
