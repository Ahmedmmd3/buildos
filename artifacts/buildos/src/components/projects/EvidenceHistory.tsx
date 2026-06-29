import React, { useState, useRef, useEffect, useCallback } from "react";
import type { TaskEvidenceLogEntry } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, History, ChevronDown, ChevronUp } from "lucide-react";

export interface EvidenceHistoryProps {
  taskId: number;
  lastUpdatedAt?: string | null;
  t: (k: string) => string;
  lang: string;
}

type HistoryError = "session_expired" | "fetch_error" | null;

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

export function EvidenceHistory({ taskId, lastUpdatedAt, t, lang }: EvidenceHistoryProps) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<TaskEvidenceLogEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<HistoryError>(null);

  const openRef = useRef(open);
  openRef.current = open;

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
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
  }, [taskId]);

  const isMounted = useRef(false);

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    setLog(null);
    setError(null);
    if (openRef.current) {
      fetchHistory();
    }
  }, [lastUpdatedAt, fetchHistory]);

  const toggle = async () => {
    const nowOpen = !open;
    setOpen(nowOpen);
    if (nowOpen && !loading && log === null) {
      await fetchHistory();
    }
  };

  const retry = async () => {
    setLog(null);
    await fetchHistory();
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
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[11px] text-destructive italic">{t("evidenceHistorySessionExpired")}</p>
              <button
                type="button"
                onClick={retry}
                className="text-[11px] text-primary underline underline-offset-2 hover:text-primary/80 transition-colors shrink-0"
              >
                {t("evidenceRetry")}
              </button>
            </div>
          ) : error === "fetch_error" ? (
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[11px] text-destructive italic">{t("evidenceHistoryError")}</p>
              <button
                type="button"
                onClick={retry}
                className="text-[11px] text-primary underline underline-offset-2 hover:text-primary/80 transition-colors shrink-0"
              >
                {t("evidenceRetry")}
              </button>
            </div>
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
