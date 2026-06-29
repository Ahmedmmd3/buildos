import React, { useState } from "react";
import { useListProjectTasks, getListProjectTasksQueryKey } from "@workspace/api-client-react";
import type { TaskEvidenceLogEntry } from "@workspace/api-client-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FileText, Image, CheckCircle2, Circle, Clock, ImageOff, History, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: number;
  projectName: string;
}

function taskStatusIcon(status: string) {
  if (status === "done" || status === "completed") {
    return <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />;
  }
  if (status === "in_progress" || status === "in-progress") {
    return <Clock className="w-4 h-4 text-primary shrink-0" />;
  }
  return <Circle className="w-4 h-4 text-muted-foreground shrink-0" />;
}

function taskStatusLabel(status: string, t: (k: any) => string): string {
  if (status === "done" || status === "completed") return t("taskStatusDone");
  if (status === "in_progress" || status === "in-progress") return t("taskStatusInProgress");
  return t("taskStatusTodo");
}

function taskStatusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "done" || status === "completed") return "default";
  if (status === "in_progress" || status === "in-progress") return "secondary";
  return "outline";
}

function formatDate(iso: string | null | undefined, lang: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(lang === "ar" ? "ar-SA" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

interface EvidenceHistoryProps {
  taskId: number;
  t: (k: any) => string;
  lang: string;
}

type HistoryError = "session_expired" | "fetch_error" | null;

function EvidenceHistory({ taskId, t, lang }: EvidenceHistoryProps) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<TaskEvidenceLogEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<HistoryError>(null);

  const toggle = async () => {
    if (!open && log === null && error === null) {
      setLoading(true);
      try {
        const res = await fetch(`/api/tasks/${taskId}/evidence-log`, { credentials: "include" });
        if (res.ok) {
          setLog(await res.json());
        } else if (res.status === 401) {
          setError("session_expired");
        } else {
          setError("fetch_error");
        }
      } catch {
        setError("fetch_error");
      } finally {
        setLoading(false);
      }
    }
    setOpen((v) => !v);
  };

  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={toggle}
        className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors font-medium uppercase tracking-wide"
      >
        <History className="w-3 h-3" />
        {t("evidenceEditHistory")}
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {open && (
        <div className="mt-2 space-y-2">
          {loading ? (
            <Skeleton className="h-8 w-full" />
          ) : error === "session_expired" ? (
            <p className="text-[11px] text-destructive italic">{t("evidenceHistorySessionExpired")}</p>
          ) : error === "fetch_error" ? (
            <p className="text-[11px] text-destructive italic">{t("evidenceHistoryError")}</p>
          ) : !log?.length ? (
            <p className="text-[11px] text-muted-foreground italic">{t("evidenceHistoryEmpty")}</p>
          ) : (
            log.map((entry) => {
              const fieldLabel = entry.field === "note" ? t("evidenceFieldNote") : t("evidenceFieldPhoto");
              const newVal = entry.newValue ? (
                entry.field === "photoUrl" ? (
                  <span className="italic">[photo]</span>
                ) : (
                  <span className="font-medium">"{entry.newValue}"</span>
                )
              ) : (
                <span className="italic text-destructive">{t("evidenceRemoved")}</span>
              );
              return (
                <div key={entry.id} className="rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground space-y-0.5">
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="font-medium text-foreground capitalize">{fieldLabel}</span>
                    <span>→</span>
                    <span>{newVal}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    <span>{formatDate(entry.changedAt, lang)}</span>
                    {entry.changedBy && (
                      <>
                        <span>·</span>
                        <span>{t("evidenceChangedBy")} {entry.changedBy}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export function ProjectTasksSheet({ open, onClose, projectId, projectName }: Props) {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const canViewHistory = isAdmin || user?.role === "engineer";
  const { data: tasks, isLoading } = useListProjectTasks(projectId, {
    query: { enabled: open, queryKey: getListProjectTasksQueryKey(projectId) },
  });
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);
  const [photoErrors, setPhotoErrors] = useState<Record<number, boolean>>({});
  const [lightboxError, setLightboxError] = useState(false);

  return (
    <>
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>{t("tasksTitlePanel")}</SheetTitle>
            <SheetDescription className="truncate">{projectName}</SheetDescription>
          </SheetHeader>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-lg border border-border p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4 rounded-full" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-5 w-16 rounded-full ms-auto" />
                  </div>
                </div>
              ))}
            </div>
          ) : !tasks?.length ? (
            <p className="text-sm text-muted-foreground text-center py-12">{t("noTasks")}</p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const isDone = task.status === "done" || task.status === "completed";
                const title = lang === "ar" ? task.titleAr : task.titleEn;
                return (
                  <div
                    key={task.id}
                    className="rounded-lg border border-border p-4 space-y-3 bg-card"
                  >
                    {/* Task header row */}
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5">{taskStatusIcon(task.status)}</span>
                      <span className="flex-1 text-sm font-medium leading-snug">{title}</span>
                      <Badge
                        variant={taskStatusVariant(task.status)}
                        className="shrink-0 text-[10px]"
                      >
                        {taskStatusLabel(task.status, t)}
                      </Badge>
                    </div>

                    {/* Evidence — only for done tasks */}
                    {isDone && (task.note || task.photoUrl) && (
                      <div className="space-y-2 pt-1 border-t border-border">
                        {/* Field note */}
                        {task.note && (
                          <div className="flex items-start gap-2 rounded-md bg-muted/50 px-3 py-2">
                            <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
                                {t("fieldNote")}
                              </p>
                              <p className="text-sm leading-relaxed break-words">{task.note}</p>
                              {task.noteUpdatedAt && (
                                <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                                  <Clock className="w-2.5 h-2.5" />
                                  {t("evidenceLastModified")}: {formatDate(task.noteUpdatedAt, lang)}
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Completion photo thumbnail */}
                        {task.photoUrl && (
                          <div>
                            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mb-1.5 flex items-center gap-1">
                              <Image className="w-3 h-3" />
                              {t("completionPhoto")}
                            </p>
                            {photoErrors[task.id] ? (
                              <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-3 w-full max-w-[200px] text-muted-foreground">
                                <ImageOff className="w-4 h-4 shrink-0" />
                                <span className="text-xs">{t("photoCouldNotLoad")}</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="relative group rounded-md overflow-hidden border border-border w-full max-w-[200px] aspect-video block"
                                onClick={() => {
                                  setLightboxError(false);
                                  setExpandedPhoto(task.photoUrl!);
                                }}
                                title={t("expandPhoto")}
                              >
                                <img
                                  src={task.photoUrl}
                                  alt={t("completionPhoto")}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                  onError={() =>
                                    setPhotoErrors((prev) => ({ ...prev, [task.id]: true }))
                                  }
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                  <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded px-2 py-0.5">
                                    {t("expandPhoto")}
                                  </span>
                                </div>
                              </button>
                            )}
                            {task.photoUpdatedAt && (
                              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {t("evidenceLastModified")}: {formatDate(task.photoUpdatedAt, lang)}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Admin + engineer: edit history toggle */}
                        {canViewHistory && (
                          <EvidenceHistory taskId={task.id} t={t} lang={lang} />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Full-size photo lightbox */}
      <Dialog open={!!expandedPhoto} onOpenChange={(v) => { if (!v) { setExpandedPhoto(null); setLightboxError(false); } }}>
        <DialogContent className="max-w-3xl p-2 bg-black border-0">
          {expandedPhoto && (
            lightboxError ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-white/70">
                <ImageOff className="w-10 h-10" />
                <span className="text-sm">{t("photoCouldNotLoad")}</span>
              </div>
            ) : (
              <img
                src={expandedPhoto}
                alt={t("completionPhoto")}
                className="w-full h-auto max-h-[80vh] object-contain rounded"
                onError={() => setLightboxError(true)}
              />
            )
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
