import React, { useState, useRef, useEffect, useCallback } from "react";
import type { TaskEvidenceLogEntry } from "@workspace/api-client-react";
import { authedFetch, SessionExpiredError } from "@/lib/authed-fetch";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, History, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";

const STALE_MS = 60_000;

export interface EvidenceHistoryProps {
  taskId: number;
  lastUpdatedAt?: string | null;
  t: (k: string) => string;
  lang: string;
  cacheKey?: string | number | null;
}

type HistoryError = "fetch_error" | null;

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

export function EvidenceHistory({ taskId, t, lang, cacheKey, lastUpdatedAt }: EvidenceHistoryProps) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<TaskEvidenceLogEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<HistoryError>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<number | null>(null);

  const openRef = useRef(open);
  openRef.current = open;

  // Synchronously clear stale data when taskId changes so the previous task's
  // entries are never visible even for a single render cycle.
  const prevTaskIdRef = useRef<number>(taskId);
  if (prevTaskIdRef.current !== taskId) {
    prevTaskIdRef.current = taskId;
    setLog(null);
    setError(null);
    setLoading(open);
  }

  const fetchHistory = useCallback(async (background = false) => {
    if (background) {
      setRefreshing(true);
    } else {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await authedFetch(`/api/tasks/${taskId}/evidence-log`);
      if (res.ok) {
        setLog(await res.json());
        setLastFetchedAt(Date.now());
      } else if (!background) {
        setError("fetch_error");
      }
    } catch (err) {
      if (!(err instanceof SessionExpiredError)) {
        if (!background) setError("fetch_error");
      }
    } finally {
      if (background) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, [taskId]);

  const POLL_MS = 30_000;

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => {
      fetchHistory(true);
    }, POLL_MS);
    return () => clearInterval(id);
  }, [open, fetchHistory]);

  const effectiveKey = cacheKey != null ? String(cacheKey) : (lastUpdatedAt ?? undefined);

  const isMounted = useRef(false);

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    setLog(null);
    setError(null);
    setLastFetchedAt(null);
    if (openRef.current) {
      fetchHistory(false);
    }
  }, [effectiveKey, fetchHistory]);

  const toggle = async () => {
    const nowOpen = !open;
    setOpen(nowOpen);
    if (!nowOpen) {
      setError(null);
      return;
    }
    if (!loading) {
      if (log === null) {
        await fetchHistory(false);
      } else if (lastFetchedAt !== null && Date.now() - lastFetchedAt > STALE_MS) {
        fetchHistory(true);
      }
    }
  };

  const retry = async () => {
    setLog(null);
    setLastFetchedAt(null);
    await fetchHistory(false);
  };

  const refresh = () => {
    fetchHistory(true);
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
          ) : (
            <>
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={refresh}
                  disabled={refreshing}
                  data-testid="refresh-button"
                  className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  title={t("evidenceRefresh")}
                >
                  <RefreshCw className={`w-3 h-3${refreshing ? " animate-spin" : ""}`} />
                  {t("evidenceRefresh")}
                </button>
              </div>
              {!log?.length ? (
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
