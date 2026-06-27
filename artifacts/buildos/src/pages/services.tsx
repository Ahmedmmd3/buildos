import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import {
  useListServiceTypes,
  useListServiceRequests,
  useUpdateServiceRequest,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import { Check, Circle, ChevronDown, ChevronUp, Save, User, Settings } from "lucide-react";
import * as Icons from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

/* ─── Tracking stepper ─── */
const TRACK_STEPS = [
  { key: "pending",     labelKey: "trackPending" },
  { key: "reviewing",   labelKey: "trackReviewing" },
  { key: "approved",    labelKey: "trackApproved" },
  { key: "in_progress", labelKey: "trackInProgress" },
  { key: "completed",   labelKey: "trackCompleted" },
] as const;

const STATUS_FLOW = TRACK_STEPS.map((s) => s.key);

function stepIndex(status: string) {
  const idx = STATUS_FLOW.findIndex((s) => s === status);
  return idx === -1 ? 0 : idx;
}

function TrackingTimeline({ status }: { status: string }) {
  const { t } = useI18n();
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
                  done   ? "bg-primary border-primary text-primary-foreground" :
                  active ? "border-primary bg-primary/10 text-primary" :
                           "border-border bg-secondary text-muted-foreground"
                }`}
                initial={false}
                animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                transition={{ duration: 0.4, repeat: active ? Infinity : 0, repeatDelay: 2 }}
              >
                {done
                  ? <Check className="w-3.5 h-3.5" />
                  : <Circle className="w-2.5 h-2.5 fill-current opacity-40" />}
              </motion.div>
              <span className={`text-[10px] text-center leading-tight max-w-[56px] ${
                active ? "text-primary font-medium" : done ? "text-muted-foreground" : "text-muted-foreground/50"
              }`}>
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

/* ─── Client request card ─── */
type ServiceReq = {
  id: number;
  titleEn: string;
  titleAr: string;
  serviceType: string;
  budget?: number | null;
  assignedEngineer?: string | null;
  clientName: string;
  status: string;
  createdAt?: string | null;
};

function ServiceRequestCard({ r }: { r: ServiceReq }) {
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
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setExpanded((v) => !v)}>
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

/* ─── Admin / Engineer management row ─── */
function ManageRow({ r, onUpdated }: { r: ServiceReq; onUpdated: () => void }) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const { mutate: update, isPending } = useUpdateServiceRequest();

  const [status, setStatus] = useState(r.status);
  const [engineer, setEngineer] = useState(r.assignedEngineer ?? "");
  const [dirty, setDirty] = useState(false);

  const handleStatusChange = (val: string) => { setStatus(val); setDirty(true); };
  const handleEngineerChange = (e: React.ChangeEvent<HTMLInputElement>) => { setEngineer(e.target.value); setDirty(true); };

  const save = () => {
    update(
      { id: r.id, data: { status, assignedEngineer: engineer.trim() || undefined } },
      {
        onSuccess: () => {
          toast({ title: t("requestUpdated") });
          setDirty(false);
          onUpdated();
        },
        onError: () => toast({ title: t("requestUpdateError"), variant: "destructive" }),
      },
    );
  };

  const currentStep = stepIndex(status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-4 space-y-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="font-semibold leading-snug">{lang === "ar" ? r.titleAr : r.titleEn}</p>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {r.clientName}
            </span>
            <span className="opacity-40">·</span>
            <span>{r.serviceType}</span>
            {r.budget && (
              <>
                <span className="opacity-40">·</span>
                <span>{formatCurrency(r.budget, lang)}</span>
              </>
            )}
          </div>
        </div>
        <Badge variant={statusVariant(r.status)}>{statusLabel(r.status, lang)}</Badge>
      </div>

      {/* Mini tracking bar */}
      <div className="flex items-center gap-1">
        {STATUS_FLOW.map((s, i) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < currentStep ? "bg-primary" :
              i === currentStep ? "bg-primary/50" :
              "bg-border"
            }`}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground px-0.5">
        {TRACK_STEPS.map((s) => (
          <span key={s.key} className={stepIndex(status) === stepIndex(s.key) ? "text-primary font-medium" : ""}>
            {t(s.labelKey as any)}
          </span>
        ))}
      </div>

      {/* Controls */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">{t("changeStatus")}</Label>
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRACK_STEPS.map((s) => (
                <SelectItem key={s.key} value={s.key}>
                  {t(s.labelKey as any)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">{t("assignEngineer")}</Label>
          <Input
            value={engineer}
            onChange={handleEngineerChange}
            placeholder={t("engineerPlaceholder")}
            className="h-9"
          />
        </div>
      </div>

      {dirty && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Button size="sm" className="gap-1.5 w-full" onClick={save} disabled={isPending}>
            <Save className="w-3.5 h-3.5" />
            {isPending ? "..." : t("saveChanges")}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}

/* ─── Management panel (admin/engineer only) ─── */
function ManagePanel() {
  const { t } = useI18n();
  const { data: requests, refetch } = useListServiceRequests();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Settings className="w-4 h-4 text-primary" />
        <p className="text-sm text-muted-foreground">{t("allRequests")}</p>
        <span className="text-xs bg-secondary text-secondary-foreground rounded-full px-2 py-0.5">
          {requests?.length ?? 0}
        </span>
      </div>

      {!requests?.length ? (
        <div className="text-center text-muted-foreground py-16">{t("noRequestsYet")}</div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <ManageRow key={r.id} r={r} onUpdated={refetch} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Service icon ─── */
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

/* ─── Page ─── */
export default function Services() {
  const { t, lang } = useI18n();
  const { role } = useAuth();
  const { data: types } = useListServiceTypes();
  const { data: requests } = useListServiceRequests();

  const isManager = role === "admin" || role === "engineer";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("services")}</h1>
        <p className="text-muted-foreground mt-1">{t("servicesSubtitle")}</p>
      </div>

      <Tabs defaultValue={isManager ? "manage" : "requests"}>
        <TabsList>
          {isManager && (
            <TabsTrigger value="manage" className="gap-1.5">
              <Settings className="w-3.5 h-3.5" />
              {t("manageRequests")}
            </TabsTrigger>
          )}
          <TabsTrigger value="requests">{t("myRequests")}</TabsTrigger>
          <TabsTrigger value="catalog">{t("availableServices")}</TabsTrigger>
        </TabsList>

        {/* ── Admin/Engineer: manage all requests ── */}
        {isManager && (
          <TabsContent value="manage" className="mt-4">
            <ManagePanel />
          </TabsContent>
        )}

        {/* ── Client: my requests with tracking ── */}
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

        {/* ── Service catalog ── */}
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
