import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { useListProjects, useUpdateProject } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/format";
import { statusLabel, statusVariant, riskLabel } from "@/lib/labels";
import { MapPin, User, ChevronRight, ChevronLeft, LayoutGrid, List, Save, ClipboardList, FolderOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ProjectTasksSheet } from "@/components/projects/ProjectTasksSheet";

function ProgressEditor({ id, progress, onSaved }: { id: number; progress: number; onSaved: () => void }) {
  const { t } = useI18n();
  const { toast } = useToast();
  const { mutate: updateProject, isPending } = useUpdateProject();
  const [draft, setDraft] = React.useState(progress);
  const dirty = draft !== progress;

  return (
    <div className="flex items-center gap-2 pt-2 border-t border-border" onClick={(e) => e.stopPropagation()}>
      <input
        type="range"
        min={0}
        max={100}
        value={draft}
        onChange={(e) => setDraft(Number(e.target.value))}
        className="flex-1 accent-primary cursor-pointer"
        style={{ height: "4px" }}
      />
      <span className="text-xs font-semibold w-9 shrink-0 text-end tabular-nums">{draft}%</span>
      {dirty && (
        <Button
          size="sm"
          className="h-6 text-xs px-2 gap-1 shrink-0"
          disabled={isPending}
          onClick={() =>
            updateProject(
              { id, data: { progress: draft } },
              {
                onSuccess: () => { toast({ title: t("progressUpdated") }); onSaved(); },
                onError: () => toast({ title: t("errorGeneric"), variant: "destructive" }),
              }
            )
          }
        >
          <Save className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}

const KANBAN_COLUMNS = [
  { key: "planning",    labelKey: "kanbanPlanning" },
  { key: "in_progress", labelKey: "kanbanInProgress" },
  { key: "in_review",   labelKey: "kanbanReview" },
  { key: "completed",   labelKey: "kanbanCompleted" },
] as const;

type KanbanStatus = (typeof KANBAN_COLUMNS)[number]["key"];

const COLUMN_ORDER = KANBAN_COLUMNS.map((c) => c.key);

function columnIndex(status: string): number {
  const idx = COLUMN_ORDER.indexOf(status as KanbanStatus);
  return idx === -1 ? 0 : idx;
}

export default function Projects() {
  const { t, lang, dir } = useI18n();
  const { role } = useAuth();
  const { data: projects, isLoading, refetch } = useListProjects();
  const { mutate: updateProject } = useUpdateProject();
  const { toast } = useToast();
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [tasksSheet, setTasksSheet] = useState<{ id: number; name: string } | null>(null);
  const isRtl = dir === "rtl";
  const canMove = role === "engineer" || role === "admin";
  const canEdit = role === "engineer" || role === "admin";
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const columns = useMemo(() => {
    return KANBAN_COLUMNS.map((col) => ({
      ...col,
      label: t(col.labelKey as any),
      items: (projects ?? []).filter((p) => {
        const s = p.status as string;
        return col.key === "planning"
          ? !COLUMN_ORDER.includes(s as KanbanStatus) || s === "planning"
          : s === col.key;
      }),
    }));
  }, [projects, t]);

  const moveProject = (id: number, currentStatus: string, direction: "next" | "prev") => {
    const ci = columnIndex(currentStatus);
    const newIdx = direction === "next" ? ci + 1 : ci - 1;
    if (newIdx < 0 || newIdx >= COLUMN_ORDER.length) return;
    const newStatus = COLUMN_ORDER[newIdx];
    updateProject(
      { id, data: { status: newStatus } },
      {
        onSuccess: () => {
          refetch();
          toast({ title: t("kanban" + newStatus.replace(/_([a-z])/g, (_: string, l: string) => l.toUpperCase()) as any) });
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("projects")}</h1>
          <p className="text-muted-foreground mt-1">{t("projectsSubtitle")}</p>
        </div>
        <div className="flex items-center gap-2 border border-border rounded-lg p-1">
          <Button
            size="sm"
            variant={view === "kanban" ? "default" : "ghost"}
            className="gap-1.5"
            onClick={() => setView("kanban")}
          >
            <LayoutGrid className="w-4 h-4" />
            {t("kanbanView")}
          </Button>
          <Button
            size="sm"
            variant={view === "list" ? "default" : "ghost"}
            className="gap-1.5"
            onClick={() => setView("list")}
          >
            <List className="w-4 h-4" />
            {t("listView")}
          </Button>
        </div>
      </div>

      {isLoading ? (
        view === "list" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 flex-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-10" />
                    </div>
                    <Skeleton className="h-2 w-full rounded-full" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Skeleton className="h-3 w-12" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                    <div className="space-y-1">
                      <Skeleton className="h-3 w-12" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {Array.from({ length: 4 }).map((_, col) => (
              <div key={col} className="flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-2.5 h-2.5 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-5 w-6 rounded-full" />
                </div>
                <div className="space-y-3 min-h-[120px]">
                  {Array.from({ length: col === 2 ? 1 : col === 3 ? 2 : 3 }).map((_, j) => (
                    <Card key={j}>
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-5 w-16 rounded-full shrink-0" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <Skeleton className="h-3 w-14" />
                            <Skeleton className="h-3 w-8" />
                          </div>
                          <Skeleton className="h-1.5 w-full rounded-full" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Skeleton className="h-3 w-10" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                          <div className="space-y-1">
                            <Skeleton className="h-3 w-10" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-border pt-2">
                          <Skeleton className="h-3 w-20" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : view === "kanban" ? (
        /* ─── KANBAN BOARD ─── */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {columns.map((col, colIdx) => (
            <div key={col.key} className="flex flex-col gap-3">
              {/* Column header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    col.key === "planning" ? "bg-secondary" :
                    col.key === "in_progress" ? "bg-primary" :
                    col.key === "in_review" ? "bg-[hsl(var(--accent))]" :
                    "bg-green-500"
                  }`} />
                  <span className="font-semibold text-sm">{col.label}</span>
                </div>
                <span className="text-xs text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
                  {col.items.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-3 min-h-[120px]">
                <AnimatePresence>
                  {col.items.map((p) => {
                    const ci = columnIndex(p.status);
                    const canNext = ci < COLUMN_ORDER.length - 1;
                    const canPrev = ci > 0;
                    return (
                      <motion.div
                        key={p.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.22 }}
                      >
                        <Card className="group hover:shadow-md transition-shadow cursor-default">
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-sm leading-snug">
                                {lang === "ar" ? p.nameAr : p.nameEn}
                              </p>
                              <Badge variant={statusVariant(p.status)} className="shrink-0 text-[10px]">
                                {statusLabel(p.status, lang)}
                              </Badge>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>{t("progress")}</span>
                                <span className="font-medium text-foreground">{p.progress}%</span>
                              </div>
                              <Progress value={p.progress} className="h-1.5" />
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <div className="text-muted-foreground">{t("budget")}</div>
                                <div className="font-medium">{formatCurrency(p.budget, lang)}</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground">{t("spent")}</div>
                                <div className="font-medium">{formatCurrency(p.spent, lang)}</div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-2">
                              <span className="flex items-center gap-1 truncate">
                                <User className="w-3 h-3 shrink-0" />
                                <span className="truncate">{p.clientName}</span>
                              </span>
                              <span className="flex items-center gap-1 shrink-0">
                                <MapPin className="w-3 h-3" />
                                {p.location}
                              </span>
                            </div>

                            {/* View Tasks button */}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs gap-1 w-full justify-start px-1 text-muted-foreground hover:text-foreground"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTasksSheet({ id: p.id, name: lang === "ar" ? p.nameAr : p.nameEn });
                              }}
                            >
                              <ClipboardList className="w-3 h-3" />
                              {t("viewTasks")}
                            </Button>

                            {/* Progress editor — engineer/admin only */}
                            {canEdit && (
                              <ProgressEditor id={p.id} progress={p.progress} onSaved={refetch} />
                            )}

                            {/* Move buttons — hidden for client (read-only) */}
                            {canMove && (
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs gap-1 flex-1"
                                  disabled={!canPrev}
                                  onClick={() => moveProject(p.id, p.status, "prev")}
                                >
                                  <PrevIcon className="w-3 h-3" />
                                  {t("moveToPrev")}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs gap-1 flex-1"
                                  disabled={!canNext}
                                  onClick={() => moveProject(p.id, p.status, "next")}
                                >
                                  {t("moveToNext")}
                                  <NextIcon className="w-3 h-3" />
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {col.items.length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-xl h-20 flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
                    <FolderOpen className="w-5 h-5 opacity-40" />
                    {t("noProjectsFound")}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ─── LIST VIEW ─── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {!projects?.length ? (
            <div className="col-span-3 flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <FolderOpen className="w-12 h-12 opacity-30" />
              <p>{t("noProjectsFound")}</p>
            </div>
          ) : (
            projects.map((p) => (
              <Card key={p.id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg leading-snug">
                      {lang === "ar" ? p.nameAr : p.nameEn}
                    </CardTitle>
                    <Badge variant={statusVariant(p.status)}>{statusLabel(p.status, lang)}</Badge>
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
                    <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{p.clientName}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{p.location}</span>
                  </div>
                  {p.riskLevel && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">{t("risk")}: </span>
                      <span className="font-medium">{riskLabel(p.riskLevel, lang)}</span>
                    </div>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 w-full mt-1"
                    onClick={() =>
                      setTasksSheet({ id: p.id, name: lang === "ar" ? p.nameAr : p.nameEn })
                    }
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    {t("viewTasks")}
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {tasksSheet && (
        <ProjectTasksSheet
          open={!!tasksSheet}
          onClose={() => setTasksSheet(null)}
          projectId={tasksSheet.id}
          projectName={tasksSheet.name}
        />
      )}
    </div>
  );
}
