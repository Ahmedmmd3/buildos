import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";

import type { TranslationKey } from "@/context/I18nContext";
import type { useColors } from "@/hooks/useColors";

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
}

export function EvidenceHistoryPanel({
  taskId,
  token,
  baseUrl,
  t,
  language,
  colors,
}: EvidenceHistoryPanelProps) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<EvidenceLogEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<HistoryError>(null);

  const toggle = async () => {
    if (!open && log === null && error === null) {
      setLoading(true);
      try {
        const res = await fetch(`${baseUrl}/api/tasks/${taskId}/evidence-log`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          setLog((await res.json()) as EvidenceLogEntry[]);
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
            <Text
              testID="evidence-history-error"
              style={{ fontSize: 11, color: colors.destructive, fontStyle: "italic" }}
            >
              {t("evidenceHistoryError")}
            </Text>
          ) : !log?.length ? (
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
        </View>
      )}
    </View>
  );
}
