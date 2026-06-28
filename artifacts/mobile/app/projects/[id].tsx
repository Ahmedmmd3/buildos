import { Feather } from "@expo/vector-icons";
import {
  useGetProject,
  useListProjectTasks,
  useUpdateProject,
  useUpdateTask,
} from "@workspace/api-client-react";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";

const STATUS_CYCLE: Record<string, string> = {
  todo: "in-progress",
  "in-progress": "done",
  in_progress: "done",
  done: "todo",
  completed: "todo",
};

function nextStatus(current: string): string {
  return STATUS_CYCLE[current] ?? "in-progress";
}

function taskStatusIcon(status: string): string {
  if (status === "done" || status === "completed") return "check-circle";
  if (status === "in-progress" || status === "in_progress") return "clock";
  return "circle";
}

function InfoRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 }}>
      <View style={{
        width: 32, height: 32, borderRadius: 8,
        backgroundColor: colors.muted,
        alignItems: "center", justifyContent: "center",
      }}>
        <Feather name={icon as never} size={15} color={colors.mutedForeground} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>{label}</Text>
        <Text style={{ fontSize: 14, color: colors.foreground, fontFamily: "Inter_500Medium", marginTop: 1 }}>{value}</Text>
      </View>
    </View>
  );
}

function StatusBadge({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const colorMap: Record<string, string> = {
    planning: colors.info,
    "in-progress": colors.warning,
    in_progress: colors.warning,
    completed: colors.success,
    "on-hold": colors.mutedForeground,
    on_hold: colors.mutedForeground,
    "at-risk": colors.destructive,
    at_risk: colors.destructive,
    todo: colors.mutedForeground,
    done: colors.success,
  };
  const c = colorMap[status] ?? colors.mutedForeground;
  return (
    <View style={{ backgroundColor: c + "22", borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ color: c, fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" }}>
        {status.replace(/-|_/g, " ")}
      </Text>
    </View>
  );
}

function PriorityBadge({ priority, colors }: { priority: string; colors: ReturnType<typeof useColors> }) {
  const colorMap: Record<string, string> = {
    low: colors.success,
    medium: colors.warning,
    high: colors.destructive,
    critical: colors.destructive,
  };
  const c = colorMap[priority] ?? colors.mutedForeground;
  return (
    <View style={{ backgroundColor: c + "22", borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ color: c, fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "capitalize" }}>
        {priority}
      </Text>
    </View>
  );
}

function ProgressSlider({
  value,
  onChange,
  colors,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  colors: ReturnType<typeof useColors>;
  disabled?: boolean;
}) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackWidthRef = useRef(0);

  const clamp = useCallback((x: number, w: number) => {
    const pct = Math.round(Math.min(100, Math.max(0, (x / w) * 100)));
    return pct;
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (evt) => {
        if (trackWidthRef.current > 0) {
          onChange(clamp(evt.nativeEvent.locationX, trackWidthRef.current));
        }
      },
      onPanResponderMove: (evt) => {
        if (trackWidthRef.current > 0) {
          onChange(clamp(evt.nativeEvent.locationX, trackWidthRef.current));
        }
      },
    }),
  ).current;

  const pct = Math.min(100, Math.max(0, value));
  const thumbLeftPct = pct / 100;

  return (
    <View
      style={{ height: 40, justifyContent: "center" }}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        setTrackWidth(w);
        trackWidthRef.current = w;
      }}
      {...(disabled ? {} : panResponder.panHandlers)}
    >
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border }}>
        <View
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.primary,
            width: trackWidth > 0 ? trackWidth * thumbLeftPct : 0,
          }}
        />
      </View>
      {!disabled && (
        <View
          style={{
            position: "absolute",
            left: trackWidth > 0 ? trackWidth * thumbLeftPct - 12 : 0,
            top: 8,
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: colors.primary,
            elevation: 4,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3,
          }}
        />
      )}
    </View>
  );
}

function PendingSyncBanner({
  count,
  isSyncing,
  colors,
}: {
  count: number;
  isSyncing: boolean;
  colors: ReturnType<typeof useColors>;
}) {
  if (count === 0) return null;
  return (
    <View style={{
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.warning + "22",
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginHorizontal: 20,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.warning + "44",
    }}>
      {isSyncing ? (
        <ActivityIndicator size="small" color={colors.warning} />
      ) : (
        <Feather name="wifi-off" size={14} color={colors.warning} />
      )}
      <Text style={{ fontSize: 12, color: colors.warning, fontFamily: "Inter_500Medium", flex: 1 }}>
        {isSyncing
          ? `Syncing ${count} pending update${count !== 1 ? "s" : ""}…`
          : `${count} pending sync${count !== 1 ? "s" : ""} — will retry when online`}
      </Text>
    </View>
  );
}

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = Number(id);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language } = useI18n();
  const { user } = useAuth();

  const canEdit = user?.role === "engineer" || user?.role === "admin" || user?.role === "contractor";

  const { data: project, isLoading: projectLoading } = useGetProject({ id: projectId });
  const { data: tasksData, isLoading: tasksLoading } = useListProjectTasks({ id: projectId });

  const [localProgress, setLocalProgress] = useState<number | null>(null);
  const [progressSaving, setProgressSaving] = useState(false);
  const saveProgressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [localTaskStatuses, setLocalTaskStatuses] = useState<Record<number, string>>({});
  const [taskSaving, setTaskSaving] = useState<Record<number, boolean>>({});

  const { mutateAsync: patchProject } = useUpdateProject();
  const { mutateAsync: patchTask } = useUpdateTask();

  const baseUrl = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

  const { pendingCount, isSyncing, enqueue } = useOfflineQueue({
    patchProject: ({ id: rid, data }) => patchProject({ id: rid, data }),
    patchTask: ({ id: rid, data }) => patchTask({ id: rid, data }),
    baseUrl,
  });

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0);

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    headerBar: {
      paddingTop: topPadding + 12,
      paddingHorizontal: 20,
      paddingBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    headerTitle: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      flex: 1,
    },
    content: { padding: 20 },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 14,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    progressBar: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
      marginTop: 8,
    },
    progressFill: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },
    taskItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 12,
    },
    taskTitle: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
      flex: 1,
    },
    loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  });

  if (projectLoading) {
    return (
      <View style={[styles.container, styles.loading]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!project) {
    return (
      <View style={[styles.container, styles.loading]}>
        <Feather name="alert-circle" size={40} color={colors.destructive} />
        <Text style={{ color: colors.mutedForeground, marginTop: 12, fontFamily: "Inter_400Regular" }}>
          {t("error")}
        </Text>
      </View>
    );
  }

  const name = language === "ar" && project.nameAr ? project.nameAr : project.nameEn;
  const serverProgress = project.progress ?? 0;
  const displayProgress = localProgress !== null ? localProgress : serverProgress;

  function handleProgressChange(newVal: number) {
    setLocalProgress(newVal);
    if (saveProgressTimer.current) clearTimeout(saveProgressTimer.current);
    saveProgressTimer.current = setTimeout(async () => {
      setProgressSaving(true);
      try {
        await patchProject({ id: projectId, data: { progress: newVal } });
      } catch {
        // Queue for offline retry — keep the optimistic value shown to user
        enqueue({
          key: `progress:${projectId}`,
          type: "progress",
          resourceId: projectId,
          data: { progress: newVal },
          timestamp: Date.now(),
        });
      } finally {
        setProgressSaving(false);
      }
    }, 600);
  }

  async function handleTaskToggle(taskId: number, currentStatus: string) {
    const next = nextStatus(currentStatus);
    setLocalTaskStatuses((prev) => ({ ...prev, [taskId]: next }));
    setTaskSaving((prev) => ({ ...prev, [taskId]: true }));
    try {
      await patchTask({ id: taskId, data: { status: next } });
    } catch {
      // Keep optimistic status and queue for retry when online
      enqueue({
        key: `task:${taskId}`,
        type: "task",
        resourceId: taskId,
        data: { status: next },
        timestamp: Date.now(),
      });
    } finally {
      setTaskSaving((prev) => ({ ...prev, [taskId]: false }));
    }
  }

  const tasks = tasksData ?? [];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
    >
      <View style={styles.headerBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{name}</Text>
        <StatusBadge status={project.status} colors={colors} />
      </View>

      <PendingSyncBanner count={pendingCount} isSyncing={isSyncing} colors={colors} />

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>{t("progress")}</Text>
            {progressSaving && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <Text style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: colors.primary }}>
              {displayProgress}%
            </Text>
          </View>

          {canEdit ? (
            <>
              <ProgressSlider
                value={displayProgress}
                onChange={handleProgressChange}
                colors={colors}
              />
              <Text style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 6 }}>
                {t("dragToUpdate")}
              </Text>
            </>
          ) : (
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${displayProgress}%` }]} />
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Details</Text>
          {project.clientName ? (
            <InfoRow icon="user" label={t("client")} value={project.clientName} colors={colors} />
          ) : null}
          {project.location ? (
            <InfoRow icon="map-pin" label={t("location")} value={project.location} colors={colors} />
          ) : null}
          {project.startDate ? (
            <InfoRow icon="calendar" label={t("startDate")} value={new Date(project.startDate).toLocaleDateString()} colors={colors} />
          ) : null}
          {project.endDate ? (
            <InfoRow icon="calendar" label={t("endDate")} value={new Date(project.endDate).toLocaleDateString()} colors={colors} />
          ) : null}
          {project.budget != null ? (
            <InfoRow icon="dollar-sign" label={t("budget")} value={`$${Number(project.budget).toLocaleString()}`} colors={colors} />
          ) : null}
          {project.spent != null ? (
            <InfoRow icon="trending-up" label={t("spent")} value={`$${Number(project.spent).toLocaleString()}`} colors={colors} />
          ) : null}
          {project.riskLevel ? (
            <InfoRow icon="alert-triangle" label={t("riskLevel")} value={project.riskLevel} colors={colors} />
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>{t("tasks")}</Text>
            {canEdit && (
              <Text style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
                {t("tapToToggle")}
              </Text>
            )}
          </View>

          {tasksLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : tasks.length > 0 ? (
            tasks.map((task) => {
              const taskTitle = language === "ar" && task.titleAr ? task.titleAr : task.titleEn;
              const effectiveStatus = localTaskStatuses[task.id] ?? task.status;
              const isSaving = taskSaving[task.id] ?? false;
              const isPending = !isSaving && pendingCount > 0;
              const iconName = taskStatusIcon(effectiveStatus);
              const iconColor =
                effectiveStatus === "done" || effectiveStatus === "completed"
                  ? colors.success
                  : effectiveStatus === "in-progress" || effectiveStatus === "in_progress"
                  ? colors.warning
                  : colors.mutedForeground;

              return (
                <Pressable
                  key={task.id}
                  style={({ pressed }) => [
                    styles.taskItem,
                    canEdit && pressed && { opacity: 0.6 },
                  ]}
                  onPress={canEdit ? () => handleTaskToggle(task.id, effectiveStatus) : undefined}
                  disabled={!canEdit || isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color={colors.primary} style={{ width: 18, height: 18 }} />
                  ) : (
                    <Feather name={iconName as never} size={18} color={iconColor} />
                  )}
                  <Text style={styles.taskTitle} numberOfLines={2}>{taskTitle}</Text>
                  <View style={{ gap: 4, alignItems: "flex-end" }}>
                    {task.priority && <PriorityBadge priority={task.priority} colors={colors} />}
                    {effectiveStatus && <StatusBadge status={effectiveStatus} colors={colors} />}
                  </View>
                </Pressable>
              );
            })
          ) : (
            <View style={{ alignItems: "center", paddingVertical: 16 }}>
              <Feather name="check-square" size={28} color={colors.mutedForeground} />
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 8, fontSize: 14 }}>
                {t("noTasks")}
              </Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
