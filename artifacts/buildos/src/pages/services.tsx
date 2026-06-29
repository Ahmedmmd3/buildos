import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { authedFetch, SessionExpiredError } from "@/lib/authed-fetch";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Check, Circle, ChevronDown, ChevronUp, Save, User, Settings, Plus, Pencil } from "lucide-react";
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
  const { data: requests, isLoading, refetch } = useListServiceRequests();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Settings className="w-4 h-4 text-primary" />
        <p className="text-sm text-muted-foreground">{t("allRequests")}</p>
        <span className="text-xs bg-secondary text-secondary-foreground rounded-full px-2 py-0.5">
          {requests?.length ?? 0}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Skeleton key={j} className="h-1.5 flex-1 rounded-full" />
                ))}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Skeleton className="h-9 w-full rounded-md" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : !requests?.length ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <Settings className="w-12 h-12 opacity-30" />
          <p>{t("noRequestsYet")}</p>
        </div>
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

/* ─── Service Types management (engineer / admin) ─── */
const EMPTY_ST = { nameEn: "", nameAr: "", descriptionEn: "", descriptionAr: "", icon: "wrench" };

function ServiceTypeRow({ st, onSaved }: { st: { id: number; nameEn: string; nameAr: string; descriptionEn?: string | null; descriptionAr?: string | null; icon: string }; onSaved: () => void }) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState({ nameEn: st.nameEn, nameAr: st.nameAr, descriptionEn: st.descriptionEn ?? "", descriptionAr: st.descriptionAr ?? "", icon: st.icon });
  const [saving, setSaving] = React.useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await authedFetch(`/api/service-types/${st.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      toast({ title: t("serviceTypeSaved") });
      setEditing(false);
      onSaved();
    } catch (err) { if (!(err instanceof SessionExpiredError)) toast({ title: t("errorGeneric"), variant: "destructive" }); }
    finally { setSaving(false); }
  };

  const name = lang === "ar" ? st.nameAr : st.nameEn;
  const IconKey = st.icon.replace(/-(\w)/g, (_: string, l: string) => l.toUpperCase());
  const Icon = (Icons as Record<string, any>)[IconKey[0].toUpperCase() + IconKey.slice(1)] ?? Icons.Wrench;

  return (
    <Card>
      <CardContent className="p-4">
        {editing ? (
          <div className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">{t("typeNameEn")}</Label><Input value={form.nameEn} onChange={(e) => setForm(f => ({ ...f, nameEn: e.target.value }))} className="h-8" /></div>
              <div className="space-y-1"><Label className="text-xs">{t("typeNameAr")}</Label><Input value={form.nameAr} onChange={(e) => setForm(f => ({ ...f, nameAr: e.target.value }))} className="h-8" dir="rtl" /></div>
              <div className="space-y-1"><Label className="text-xs">{t("typeDescEn")}</Label><Input value={form.descriptionEn} onChange={(e) => setForm(f => ({ ...f, descriptionEn: e.target.value }))} className="h-8" /></div>
              <div className="space-y-1"><Label className="text-xs">{t("typeDescAr")}</Label><Input value={form.descriptionAr} onChange={(e) => setForm(f => ({ ...f, descriptionAr: e.target.value }))} className="h-8" dir="rtl" /></div>
              <div className="space-y-1"><Label className="text-xs">{t("typeIcon")}</Label><Input value={form.icon} onChange={(e) => setForm(f => ({ ...f, icon: e.target.value }))} className="h-8" dir="ltr" placeholder="ruler, building-2, plug, hard-hat…" /></div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setEditing(false)}>{t("cancel")}</Button>
              <Button size="sm" onClick={save} disabled={saving} className="gap-1.5"><Save className="w-3.5 h-3.5" />{t("saveChanges")}</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">{name}</p>
                <p className="text-xs text-muted-foreground">{lang === "ar" ? st.descriptionAr : st.descriptionEn}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setEditing(true)}>
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AddServiceTypeForm({ onAdded }: { onAdded: () => void }) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState(EMPTY_ST);
  const [saving, setSaving] = React.useState(false);

  const save = async () => {
    if (!form.nameEn || !form.nameAr || !form.icon) return;
    setSaving(true);
    try {
      await authedFetch("/api/service-types", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      toast({ title: t("serviceTypeSaved") });
      setForm(EMPTY_ST);
      setOpen(false);
      onAdded();
    } catch (err) { if (!(err instanceof SessionExpiredError)) toast({ title: t("errorGeneric"), variant: "destructive" }); }
    finally { setSaving(false); }
  };

  if (!open) return (
    <Button onClick={() => setOpen(true)} className="gap-2"><Plus className="w-4 h-4" />{t("addServiceType")}</Button>
  );

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <h4 className="font-semibold text-sm">{t("addServiceType")}</h4>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label className="text-xs">{t("typeNameEn")}</Label><Input value={form.nameEn} onChange={(e) => setForm(f => ({ ...f, nameEn: e.target.value }))} className="h-8" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("typeNameAr")}</Label><Input value={form.nameAr} onChange={(e) => setForm(f => ({ ...f, nameAr: e.target.value }))} className="h-8" dir="rtl" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("typeDescEn")}</Label><Input value={form.descriptionEn} onChange={(e) => setForm(f => ({ ...f, descriptionEn: e.target.value }))} className="h-8" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("typeDescAr")}</Label><Input value={form.descriptionAr} onChange={(e) => setForm(f => ({ ...f, descriptionAr: e.target.value }))} className="h-8" dir="rtl" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("typeIcon")}</Label><Input value={form.icon} onChange={(e) => setForm(f => ({ ...f, icon: e.target.value }))} className="h-8" dir="ltr" placeholder="ruler, building-2, plug, hard-hat…" /></div>
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>{t("cancel")}</Button>
          <Button size="sm" onClick={save} disabled={saving || !form.nameEn || !form.nameAr || !form.icon} className="gap-1.5"><Save className="w-3.5 h-3.5" />{t("saveChanges")}</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ServiceTypesPanel() {
  const { data: types, refetch } = useListServiceTypes();
  const qc = useQueryClient();
  const refresh = () => { qc.invalidateQueries({ queryKey: ["/api/service-types"] }); refetch(); };
  return (
    <div className="space-y-4">
      <AddServiceTypeForm onAdded={refresh} />
      <div className="space-y-3">
        {(types ?? []).map((st) => <ServiceTypeRow key={st.id} st={st} onSaved={refresh} />)}
      </div>
    </div>
  );
}

/* ─── Page ─── */
export default function Services() {
  const { t, lang } = useI18n();
  const { role } = useAuth();
  const { data: types, isLoading: typesLoading } = useListServiceTypes();
  const { data: requests, isLoading: requestsLoading } = useListServiceRequests();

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
          {isManager && (
            <TabsTrigger value="types" className="gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              {t("manageServiceTypes")}
            </TabsTrigger>
          )}
        </TabsList>

        {/* ── Admin/Engineer: manage all requests ── */}
        {isManager && (
          <TabsContent value="manage" className="mt-4">
            <ManagePanel />
          </TabsContent>
        )}

        {/* ── Admin/Engineer: manage service types ── */}
        {isManager && (
          <TabsContent value="types" className="mt-4">
            <ServiceTypesPanel />
          </TabsContent>
        )}

        {/* ── Client: my requests with tracking ── */}
        <TabsContent value="requests" className="mt-4">
          {requestsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="space-y-1">
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-7 w-7 rounded-md" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : requests?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests.map((r) => (
                <ServiceRequestCard key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <Icons.ClipboardList className="w-12 h-12 opacity-30" />
              <p>{t("noRequestsYet")}</p>
            </div>
          )}
        </TabsContent>

        {/* ── Service catalog ── */}
        <TabsContent value="catalog" className="mt-4">
          {typesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="w-12 h-12 rounded-lg mb-2" />
                    <Skeleton className="h-6 w-36" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                    <Skeleton className="h-9 w-full rounded-md" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : null}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {!typesLoading && types?.map((s) => (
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
