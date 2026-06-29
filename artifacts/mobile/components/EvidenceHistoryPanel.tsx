import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";

import type { TranslationKey } from "@/context/I18nContext";
import type { useColors } from "@/hooks/useColors";

const STALE_MS = 60_000;

export interface EvidenceLogEntry {
  id: number;
  field: string;
  newValue: string | null;
  changedAt: string | null;
  changedBy: string | null;
}

type HistoryError = "session_expired" | "fetch_error" | null;

function formatDate(iso: string | null | undefined, language: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(language === "ar" ? "ar-SA" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export interface EvidenceHistoryPanelProps {
  taskId: number;
  token: string | null;
  baseUrl: string;
  t: (key: TranslationKey) => string;
  language: string;
  colors: ReturnType<typeof useColors>;
  visible?: boolean;
}

export function EvidenceHistoryPanel({
  taskId,
  token,
  baseUrl,
  t,
  language,
  colors,
  visible,
}: EvidenceHistoryPanelProps) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<EvidenceLogEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<HistoryError>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<number | null>(null);

  const openRef = useRef(open);
  openRef.current = open;

  const fetchHistory = useCallback(
    async (background = false) => {
      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setError(null);
      }
      try {
        const res = await fetch(`${baseUrl}/api/tasks/${taskId}/evidence-log`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          setLog((await res.json()) as EvidenceLogEntry[]);
          setLastFetchedAt(Date.now());
        } else if (res.status === 401) {
          if (!background) setError("session_expired");
        } else {
          if (!background) setError("fetch_error");
        }
      } catch {
        if (!background) setError("fetch_error");
      } finally {
        if (background) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [taskId, token, baseUrl],
  );

  const prevVisibleRef = useRef<boolean | undefined>(visible);
  useEffect(() => {
    const wasVisible = prevVisibleRef.current;
    prevVisibleRef.current = visible;

    if (visible === false) {
      setOpen(false);
      setError(null);
      return;
    }

    if (visible === true && wasVisible === false) {
      if (openRef.current && log !== null && lastFetchedAt !== null && Date.now() - lastFetchedAt > STALE_MS) {
        fetchHistory(true);
      }
    }
  }, [visible, log, lastFetchedAt, fetchHistory]);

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
    <View style={{ marginTop: 4 }}>
      <Pressable
        onPress={toggle}
        testID="evidence-history-toggle"
        style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
      >
        <Feather name="clock" size={11} color={colors.mutedForeground} />
        <Text
          style={{
            fontSize: 11,
            color: colors.mutedForeground,
            fontFamily: "Inter_500Medium",
            textTransform: "uppercase",
            letterSpacing: 0.4,
          }}
        >
          {t("evidenceEditHistory")}
        </Text>
        <Feather
          name={open ? "chevron-up" : "chevron-down"}
          size={11}
          color={colors.mutedForeground}
        />
      </Pressable>

      {open && (
        <View style={{ marginTop: 8, gap: 6 }}>
          {loading ? (
            <ActivityIndicator
              testID="evidence-history-loading"
              size="small"
              color={colors.mutedForeground}
            />
          ) : error === "session_expired" ? (
            <Text
              testID="evidence-history-session-expired"
              style={{ fontSize: 11, color: colors.destructive, fontStyle: "italic" }}
            >
              {t("evidenceHistorySessionExpired")}
            </Text>
          ) : error === "fetch_error" ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <Text
                testID="evidence-history-error"
                style={{ fontSize: 11, color: colors.destructive, fontStyle: "italic" }}
              >
                {t("evidenceHistoryError")}
              </Text>
              <Pressable
                testID="evidence-history-retry"
                onPress={retry}
              >
                <Text
                  style={{
                    fontSize: 11,
                    color: colors.primary,
                    textDecorationLine: "underline",
                  }}
                >
                  {t("evidenceRetry")}
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                <Pressable
                  testID="evidence-history-refresh"
                  onPress={refresh}
                  disabled={refreshing}
                  style={{ flexDirection: "row", alignItems: "center", gap: 4, opacity: refreshing ? 0.5 : 1 }}
                >
                  <Feather
                    name="refresh-cw"
                    size={11}
                    color={colors.mutedForeground}
                  />
                  <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                    {t("evidenceRefresh")}
                  </Text>
                </Pressable>
              </View>
              {!log?.length ? (
                <Text
                  testID="evidence-history-empty"
                  style={{ fontSize: 11, color: colors.mutedForeground, fontStyle: "italic" }}
                >
                  {t("evidenceHistoryEmpty")}
                </Text>
              ) : (
                log.map((entry) => {
                  const fieldLabel =
                    entry.field === "note"
                      ? t("evidenceFieldNote")
                      : t("evidenceFieldPhoto");
                  const newValText =
                    entry.newValue === null || entry.newValue === undefined
                      ? t("evidenceRemoved")
                      : entry.field === "photoUrl"
                        ? "[photo]"
                        : `"${entry.newValue}"`;
                  return (
                    <View
                      key={entry.id}
                      testID={`evidence-history-entry-${entry.id}`}
                      style={{
                        backgroundColor: colors.muted,
                        borderRadius: 8,
                        padding: 8,
                        gap: 2,
                      }}
                    >
                      <Text style={{ fontSize: 11, color: colors.foreground }}>
                        <Text style={{ fontFamily: "Inter_600SemiBold" }}>{fieldLabel}</Text>
                        {" → "}
                        <Text>{newValText}</Text>
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                        <Feather name="clock" size={9} color={colors.mutedForeground} />
                        <Text style={{ fontSize: 10, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
                          {formatDate(entry.changedAt, language)}
                          {entry.changedBy ? ` · ${t("evidenceChangedBy")} ${entry.changedBy}` : ""}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
}
