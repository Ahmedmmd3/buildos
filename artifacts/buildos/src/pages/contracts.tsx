import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import {
  useListContracts,
  useCreateContract,
  useUpdateContract,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { statusLabel, statusVariant } from "@/lib/labels";
import {
  Plus,
  FileText,
  DollarSign,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Save,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

/* ─── Types ─── */
type Contract = {
  id: number;
  titleEn: string;
  titleAr: string;
  status: string;
  value: number;
  party: string;
  signedDate?: string | null;
  createdAt: string;
};

const CONTRACT_STATUSES = ["draft", "active", "expired", "terminated"] as const;
type ContractStatus = (typeof CONTRACT_STATUSES)[number];

/* ─── Status label helpers ─── */
function contractStatusLabel(status: string, t: (k: any) => string) {
  const map: Record<string, string> = {
    draft: t("contractStatusDraft"),
    active: t("contractStatusActive"),
    expired: t("contractStatusExpired"),
    terminated: t("contractStatusTerminated"),
  };
  return map[status] ?? status;
}

/* ─── Stats card ─── */
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

/* ─── Create dialog ─── */
interface CreateForm {
  titleEn: string;
  titleAr: string;
  party: string;
  value: string;
  signedDate: string;
  status: string;
}

const EMPTY_FORM: CreateForm = {
  titleEn: "",
  titleAr: "",
  party: "",
  value: "",
  signedDate: "",
  status: "draft",
};

function CreateContractDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { mutate: create, isPending } = useCreateContract();
  const [form, setForm] = useState<CreateForm>(EMPTY_FORM);

  const set = (k: keyof CreateForm, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleEn || !form.titleAr || !form.party || !form.value) return;

    create(
      {
        data: {
          titleEn: form.titleEn.trim(),
          titleAr: form.titleAr.trim(),
          party: form.party.trim(),
          value: Number(form.value),
          status: form.status || "draft",
          signedDate: form.signedDate || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: t("contractCreated") });
          qc.invalidateQueries({ queryKey: ["/api/contracts"] });
          setForm(EMPTY_FORM);
          onClose();
        },
        onError: () => toast({ title: t("errorGeneric"), variant: "destructive" }),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            {t("createContractTitle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{t("contractTitleAr")} *</Label>
              <Input
                value={form.titleAr}
                onChange={(e) => set("titleAr", e.target.value)}
                placeholder="عقد تصميم معماري..."
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("contractTitleEn")} *</Label>
              <Input
                value={form.titleEn}
                onChange={(e) => set("titleEn", e.target.value)}
                placeholder="Architectural Design Contract..."
                required
                dir="ltr"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>{t("contractParty")} *</Label>
            <Input
              value={form.party}
              onChange={(e) => set("party", e.target.value)}
              placeholder={t("contractPartyPlaceholder")}
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{t("contractValue")} *</Label>
              <Input
                type="number"
                min={1}
                value={form.value}
                onChange={(e) => set("value", e.target.value)}
                placeholder="150000"
                dir="ltr"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("contractSignedDate")}</Label>
              <Input
                type="date"
                value={form.signedDate}
                onChange={(e) => set("signedDate", e.target.value)}
                dir="ltr"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>{t("status")}</Label>
            <Select value={form.status} onValueChange={(v) => set("status", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTRACT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {contractStatusLabel(s, t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" className="flex-1 gap-2" disabled={isPending}>
              {isPending ? "..." : (
                <>
                  <Save className="w-4 h-4" />
                  {t("createContract")}
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Contract row with expandable details ─── */
function ContractRow({ c, canManage }: { c: Contract; canManage: boolean }) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { mutate: update, isPending } = useUpdateContract();
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(c.status);
  const [signedDate, setSignedDate] = useState(c.signedDate ?? "");
  const [dirty, setDirty] = useState(false);

  const save = () => {
    update(
      {
        id: c.id,
        data: {
          status,
          signedDate: signedDate || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: t("contractUpdated") });
          qc.invalidateQueries({ queryKey: ["/api/contracts"] });
          setDirty(false);
        },
        onError: () => toast({ title: t("errorGeneric"), variant: "destructive" }),
      },
    );
  };

  return (
    <>
      <TableRow
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <TableCell className="font-medium">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
            {lang === "ar" ? c.titleAr : c.titleEn}
          </div>
        </TableCell>
        <TableCell className="text-muted-foreground">{c.party}</TableCell>
        <TableCell className="font-semibold text-primary">
          {formatCurrency(c.value, lang)}
        </TableCell>
        <TableCell>
          {c.signedDate ? formatDate(c.signedDate, lang) : (
            <span className="text-muted-foreground text-xs">{t("contractStatusDraft")}</span>
          )}
        </TableCell>
        <TableCell>
          <Badge variant={statusVariant(c.status)}>
            {contractStatusLabel(c.status, t)}
          </Badge>
        </TableCell>
        <TableCell>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v); }}>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </TableCell>
      </TableRow>

      {/* Expanded detail row */}
      <AnimatePresence>
        {expanded && (
          <TableRow>
            <TableCell colSpan={6} className="p-0 border-b-0">
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="bg-muted/30 px-6 py-4 space-y-4 border-b border-border">
                  <h4 className="text-sm font-semibold">{t("contractDetails")}</h4>

                  <div className="grid sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">{t("contractTitleEn")}</p>
                      <p className="font-medium" dir="ltr">{c.titleEn}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">{t("contractTitleAr")}</p>
                      <p className="font-medium">{c.titleAr}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">{t("signedDate")}</p>
                      <p className="font-medium">{c.signedDate ? formatDate(c.signedDate, lang) : "—"}</p>
                    </div>
                  </div>

                  {canManage && (
                    <div className="grid sm:grid-cols-3 gap-3 pt-1 border-t border-border">
                      <div className="space-y-1">
                        <Label className="text-xs">{t("updateStatus")}</Label>
                        <Select value={status} onValueChange={(v) => { setStatus(v); setDirty(true); }}>
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CONTRACT_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {contractStatusLabel(s, t)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">{t("contractSignedDate")}</Label>
                        <Input
                          type="date"
                          value={signedDate}
                          onChange={(e) => { setSignedDate(e.target.value); setDirty(true); }}
                          className="h-8"
                          dir="ltr"
                        />
                      </div>
                      {dirty && (
                        <div className="flex items-end">
                          <Button size="sm" className="gap-1.5 w-full" onClick={save} disabled={isPending}>
                            <Save className="w-3.5 h-3.5" />
                            {isPending ? "..." : t("saveChanges")}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </TableCell>
          </TableRow>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Page ─── */
export default function Contracts() {
  const { t, lang } = useI18n();
  const { role } = useAuth();
  const { data: contracts, isLoading } = useListContracts();
  const [createOpen, setCreateOpen] = useState(false);

  const canManage = role === "admin" || role === "engineer";

  const total = contracts?.length ?? 0;
  const active = contracts?.filter((c) => c.status === "active").length ?? 0;
  const draft = contracts?.filter((c) => c.status === "draft").length ?? 0;
  const totalValue = contracts?.reduce((s, c) => s + c.value, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">{t("contracts")}</h1>
          <p className="text-muted-foreground mt-1">{t("contractsSubtitle")}</p>
        </div>
        {canManage && (
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            {t("createContract")}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={FileText}    label={t("contractsTotal")}     value={total} />
        <StatCard icon={CheckCircle2} label={t("contractsActive")}   value={active} />
        <StatCard icon={Clock}        label={t("contractsDraft")}     value={draft} />
        <StatCard icon={DollarSign}   label={t("contractsTotalValue")} value={formatCurrency(totalValue, lang)} />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("title")}</TableHead>
                <TableHead>{t("party")}</TableHead>
                <TableHead>{t("contractValueLabel")}</TableHead>
                <TableHead>{t("contractSignedDate")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    {t("loading")}
                  </TableCell>
                </TableRow>
              ) : contracts?.length ? (
                contracts.map((c) => (
                  <ContractRow key={c.id} c={c} canManage={canManage} />
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="w-10 h-10 opacity-30" />
                      {t("noData")}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CreateContractDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
