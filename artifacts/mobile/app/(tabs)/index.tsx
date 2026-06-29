import { Feather } from "@expo/vector-icons";
import {
  useGetDashboardSummary,
  useListProjects,
  useListActivity,
} from "@workspace/api-client-react";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useI18n, type TranslationKey } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";

function usePulse() {
  const opacity = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);
  return opacity;
}

function SkeletonBox({
  width,
  height,
  borderRadius = 8,
  opacity,
  colors,
}: {
  width: number | string;
  height: number;
  borderRadius?: number;
  opacity: Animated.Value;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Animated.View
      style={{
        width: width as number,
        height,
        borderRadius,
        backgroundColor: colors.border,
        opacity,
      }}
    />
  );
}

function SkeletonStatCard({
  opacity,
  colors,
}: {
  opacity: Animated.Value;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: colors.radius,
        padding: 16,
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 10,
      }}
    >
      <SkeletonBox width={36} height={36} borderRadius={10} opacity={opacity} colors={colors} />
      <SkeletonBox width={48} height={22} opacity={opacity} colors={colors} />
      <SkeletonBox width={72} height={12} borderRadius={4} opacity={opacity} colors={colors} />
    </View>
  );
}

function SkeletonProjectCard({
  opacity,
  colors,
}: {
  opacity: Animated.Value;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: colors.radius,
        padding: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <SkeletonBox width={140} height={15} opacity={opacity} colors={colors} />
        <SkeletonBox width={64} height={22} borderRadius={20} opacity={opacity} colors={colors} />
      </View>
      <SkeletonBox width={100} height={12} borderRadius={4} opacity={opacity} colors={colors} />
      <SkeletonBox width="100%" height={4} borderRadius={2} opacity={opacity} colors={colors} />
    </View>
  );
}

function SkeletonActivityItem({
  opacity,
  colors,
}: {
  opacity: Animated.Value;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        gap: 12,
      }}
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: colors.border,
          marginTop: 5,
        }}
      />
      <Animated.View style={{ flex: 1, gap: 6, opacity }}>
        <SkeletonBox width="80%" height={13} borderRadius={4} opacity={opacity} colors={colors} />
        <SkeletonBox width="55%" height={13} borderRadius={4} opacity={opacity} colors={colors} />
      </Animated.View>
    </View>
  );
}

function DashboardSkeleton({
  colors,
  insets,
  sectionTitleStyle,
  sectionStyle,
  statsRowStyle,
  headerStyle,
  greetingStyle,
  nameStyle,
  t,
  user,
  roleLabel,
  bottomPad,
}: {
  colors: ReturnType<typeof useColors>;
  insets: { bottom: number };
  sectionTitleStyle: object;
  sectionStyle: object;
  statsRowStyle: object;
  headerStyle: object;
  greetingStyle: object;
  nameStyle: object;
  t: (k: TranslationKey) => string;
  user: { name?: string; role?: string } | null;
  roleLabel: string;
  bottomPad: number;
}) {
  const opacity = usePulse();
  return (
    <ScrollView
      scrollEnabled={false}
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: bottomPad }}
    >
      <View style={headerStyle}>
        <Text style={greetingStyle}>
          {t("hello")}, {roleLabel}
        </Text>
        <Text style={nameStyle}>{user?.name ?? "—"}</Text>
      </View>

      <View style={sectionStyle}>
        <Text style={sectionTitleStyle}>{t("dashboard")}</Text>
        <View style={statsRowStyle}>
          <SkeletonStatCard opacity={opacity} colors={colors} />
          <SkeletonStatCard opacity={opacity} colors={colors} />
        </View>
        <View style={[statsRowStyle, { marginTop: 8 }]}>
          <SkeletonStatCard opacity={opacity} colors={colors} />
          <SkeletonStatCard opacity={opacity} colors={colors} />
        </View>
      </View>

      <View style={sectionStyle}>
        <Text style={sectionTitleStyle}>{t("projects")}</Text>
        <SkeletonProjectCard opacity={opacity} colors={colors} />
        <SkeletonProjectCard opacity={opacity} colors={colors} />
        <SkeletonProjectCard opacity={opacity} colors={colors} />
      </View>

      <View style={sectionStyle}>
        <Text style={sectionTitleStyle}>{t("recentActivity")}</Text>
        <SkeletonActivityItem opacity={opacity} colors={colors} />
        <SkeletonActivityItem opacity={opacity} colors={colors} />
        <SkeletonActivityItem opacity={opacity} colors={colors} />
        <SkeletonActivityItem opacity={opacity} colors={colors} />
      </View>
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  colors,
}: {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: colors.radius,
        padding: 16,
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: color + "22",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        <Feather name={icon as never} size={18} color={color} />
      </View>
      <Text style={{ fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground }}>
        {value}
      </Text>
      <Text
        style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 2 }}
      >
        {label}
      </Text>
    </View>
  );
}

function StatusBadge({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const map: Record<string, string> = {
    planning: colors.info,
    "in-progress": colors.warning,
    "in_progress": colors.warning,
    completed: colors.success,
    "on-hold": colors.mutedForeground,
    "on_hold": colors.mutedForeground,
    "at-risk": colors.destructive,
    "at_risk": colors.destructive,
  };
  const bg = map[status] ?? colors.mutedForeground;
  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 20,
        backgroundColor: bg + "22",
      }}
    >
      <Text style={{ fontSize: 11, color: bg, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" }}>
        {status.replace(/-|_/g, " ")}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t, language } = useI18n();

  const isAdmin = user?.role === "admin";
  const isEngineer = user?.role === "engineer";
  const isClient = user?.role === "client";

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useGetDashboardSummary();
  const { data: projects, isLoading: projectsLoading, refetch: refetchProjects } = useListProjects({});
  const { data: activity, isLoading: activityLoading, refetch: refetchActivity } = useListActivity();

  const isLoading = summaryLoading || projectsLoading || activityLoading;

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPadding,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    greeting: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    name: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginTop: 2,
    },
    sectionTitle: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 12,
      marginTop: 8,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    section: { paddingHorizontal: 20, marginBottom: 24 },
    statsRow: { flexDirection: "row", marginHorizontal: -4 },
    projectCard: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    projectName: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 8,
    },
    progressBar: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginTop: 8,
    },
    progressFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.primary,
    },
    activityItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 12,
    },
    activityDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
      marginTop: 5,
    },
    activityMsg: {
      flex: 1,
      fontSize: 13,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
    },
  });

  const roleLabel = user?.role === "admin"
    ? t("admin")
    : user?.role === "engineer"
    ? t("engineer")
    : user?.role === "contractor"
    ? t("contractor")
    : user?.role === "client"
    ? t("clientRole")
    : t("supplierRole");

  if (isLoading) {
    return (
      <View style={styles.container}>
        <DashboardSkeleton
          colors={colors}
          insets={insets}
          sectionTitleStyle={styles.sectionTitle}
          sectionStyle={styles.section}
          statsRowStyle={styles.statsRow}
          headerStyle={styles.header}
          greetingStyle={styles.greeting}
          nameStyle={styles.name}
          t={t}
          user={user}
          roleLabel={roleLabel}
          bottomPad={insets.bottom + 90}
        />
      </View>
    );
  }

  const recentProjects = (projects ?? []).slice(0, 3);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={() => {
            refetchSummary();
            refetchProjects();
            refetchActivity();
          }}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {t("hello")}, {roleLabel}
        </Text>
        <Text style={styles.name}>{user?.name ?? "—"}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("dashboard")}</Text>
        <View style={styles.statsRow}>
          <StatCard
            label={t("totalProjects")}
            value={summary?.totalProjects ?? 0}
            icon="folder"
            color={colors.primary}
            colors={colors}
          />
          <StatCard
            label={t("activeProjects")}
            value={summary?.activeProjects ?? 0}
            icon="activity"
            color={colors.success}
            colors={colors}
          />
        </View>
        <View style={[styles.statsRow, { marginTop: 8 }]}>
          <StatCard
            label={t("openOrders")}
            value={summary?.openOrders ?? 0}
            icon="package"
            color={colors.warning}
            colors={colors}
          />
          {(isAdmin || isClient) && (
            <StatCard
              label={t("pending")}
              value={summary?.pendingServices ?? 0}
              icon="tool"
              color={colors.accent}
              colors={colors}
            />
          )}
          {(isEngineer || !isClient) && !isAdmin && (
            <StatCard
              label={t("tasks")}
              value={summary?.pendingServices ?? 0}
              icon="check-square"
              color={colors.info}
              colors={colors}
            />
          )}
        </View>
      </View>

      {recentProjects.length === 0 && (!activity || activity.length === 0) && (
        <View style={{ alignItems: "center", justifyContent: "center", paddingTop: 48, paddingHorizontal: 32 }}>
          <Feather name="inbox" size={44} color={colors.mutedForeground} />
          <Text style={{
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            marginTop: 14,
            textAlign: "center",
            lineHeight: 22,
          }}>
            {t("noDashboardData")}
          </Text>
        </View>
      )}

      {recentProjects.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("projects")}</Text>
          {recentProjects.map((project) => (
            <View key={project.id} style={styles.projectCard}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <Text style={styles.projectName} numberOfLines={1}>
                  {language === "ar" && project.nameAr ? project.nameAr : project.nameEn}
                </Text>
                <StatusBadge status={project.status} colors={colors} />
              </View>
              {project.location ? (
                <Text style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
                  {project.location}
                </Text>
              ) : null}
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${project.progress ?? 0}%` }]}
                />
              </View>
              <Text
                style={{
                  fontSize: 11,
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  marginTop: 4,
                  textAlign: "right",
                }}
              >
                {project.progress ?? 0}%
              </Text>
            </View>
          ))}
        </View>
      )}

      {activity && activity.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("recentActivity")}</Text>
          {activity.slice(0, 5).map((item, i) => (
            <View key={i} style={styles.activityItem}>
              <View style={styles.activityDot} />
              <Text style={styles.activityMsg}>
                {language === "ar" && item.messageAr ? item.messageAr : item.messageEn}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
