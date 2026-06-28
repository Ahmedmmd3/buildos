import { Feather } from "@expo/vector-icons";
import { useGetProject, useListProjectTasks } from "@workspace/api-client-react";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";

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
    "in_progress": colors.warning,
    completed: colors.success,
    "on-hold": colors.mutedForeground,
    "on_hold": colors.mutedForeground,
    "at-risk": colors.destructive,
    "at_risk": colors.destructive,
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

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = Number(id);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language } = useI18n();

  const { data: project, isLoading: projectLoading } = useGetProject({ id: projectId });
  const { data: tasks, isLoading: tasksLoading } = useListProjectTasks({ id: projectId });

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
  const progress = project.progress ?? 0;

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

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t("progress")}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: colors.primary }}>{progress}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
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
          <Text style={styles.sectionTitle}>{t("tasks")}</Text>
          {tasksLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : tasks && tasks.length > 0 ? (
            tasks.map((task) => {
              const taskTitle = language === "ar" && task.titleAr ? task.titleAr : task.titleEn;
              return (
                <View key={task.id} style={styles.taskItem}>
                  <Feather
                    name={task.status === "done" || task.status === "completed" ? "check-circle" : "circle"}
                    size={18}
                    color={
                      task.status === "done" || task.status === "completed"
                        ? colors.success
                        : colors.mutedForeground
                    }
                  />
                  <Text style={styles.taskTitle} numberOfLines={2}>{taskTitle}</Text>
                  <View style={{ gap: 4 }}>
                    {task.priority && <PriorityBadge priority={task.priority} colors={colors} />}
                    {task.status && <StatusBadge status={task.status} colors={colors} />}
                  </View>
                </View>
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
