import { Feather } from "@expo/vector-icons";
import { useListProjects } from "@workspace/api-client-react";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";

type Project = {
  id: number;
  nameEn: string;
  nameAr?: string | null;
  status: string;
  progress?: number | null;
  budget?: number | null;
  spent?: number | null;
  location?: string | null;
  clientName?: string | null;
  riskLevel?: string | null;
  startDate?: string | null;
  endDate?: string | null;
};

function StatusChip({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const colorMap: Record<string, string> = {
    planning: colors.info,
    "in-progress": colors.warning,
    "in_progress": colors.warning,
    completed: colors.success,
    "on-hold": colors.mutedForeground,
    "on_hold": colors.mutedForeground,
    "at-risk": colors.destructive,
    "at_risk": colors.destructive,
  };
  const c = colorMap[status] ?? colors.mutedForeground;
  return (
    <View style={{ backgroundColor: c + "22", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: c, fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" }}>
        {status.replace(/-|_/g, " ")}
      </Text>
    </View>
  );
}

const STATUS_FILTERS = ["all", "planning", "in-progress", "completed", "on-hold", "at-risk"];

export default function ProjectsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language, isRTL } = useI18n();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, refetch } = useListProjects({});

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const filtered = (data ?? []).filter((p) => {
    const nameMatch =
      p.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      (p.nameAr ?? "").toLowerCase().includes(search.toLowerCase());
    const statusMatch = statusFilter === "all" || p.status === statusFilter;
    return nameMatch && statusMatch;
  });

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPadding,
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 12,
    },
    searchRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      height: 44,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      textAlign: isRTL ? "right" : "left",
      marginLeft: isRTL ? 0 : 8,
      marginRight: isRTL ? 8 : 0,
    },
    filterRow: {
      flexDirection: "row",
      gap: 8,
      paddingRight: 20,
    },
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    filterTextActive: {
      color: colors.primaryForeground,
    },
    card: {
      marginHorizontal: 20,
      marginBottom: 10,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    cardName: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      flex: 1,
      marginRight: 8,
    },
    cardMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 4,
    },
    cardMetaText: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    progressBar: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginTop: 12,
    },
    progressFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.primary,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 60,
    },
    emptyText: {
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      marginTop: 12,
    },
  });

  const renderItem = ({ item }: { item: Project }) => {
    const name = language === "ar" && item.nameAr ? item.nameAr : item.nameEn;
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.8 : 1 }]}
        onPress={() => router.push(`/projects/${item.id}`)}
        testID={`project-card-${item.id}`}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardName, { textAlign: isRTL ? "right" : "left" }]} numberOfLines={1}>
            {name}
          </Text>
          <StatusChip status={item.status} colors={colors} />
        </View>
        {item.location ? (
          <View style={styles.cardMeta}>
            <Feather name="map-pin" size={12} color={colors.mutedForeground} />
            <Text style={styles.cardMetaText}>{item.location}</Text>
          </View>
        ) : null}
        {item.clientName ? (
          <View style={styles.cardMeta}>
            <Feather name="user" size={12} color={colors.mutedForeground} />
            <Text style={styles.cardMetaText}>{item.clientName}</Text>
          </View>
        ) : null}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${item.progress ?? 0}%` }]} />
        </View>
        <Text style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 4, textAlign: "right" }}>
          {item.progress ?? 0}%
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("projects")}</Text>
        <View style={styles.searchRow}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder={t("projects")}
            placeholderTextColor={colors.mutedForeground}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 90,
          flexGrow: 1,
        }}
        ListHeaderComponent={
          <FlatList
            data={STATUS_FILTERS}
            horizontal
            keyExtractor={(s) => s}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, marginBottom: 12 }}
            renderItem={({ item: s }) => (
              <Pressable
                style={[styles.filterChip, s === statusFilter && styles.filterChipActive, { marginRight: 8 }]}
                onPress={() => setStatusFilter(s)}
              >
                <Text style={[styles.filterText, s === statusFilter && styles.filterTextActive]}>
                  {s === "all" ? "All" : s.replace(/-|_/g, " ")}
                </Text>
              </Pressable>
            )}
          />
        }
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
        }
        scrollEnabled={filtered.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="folder" size={40} color={colors.mutedForeground} />
            <Text style={styles.emptyText}>{t("noProjects")}</Text>
          </View>
        }
      />
    </View>
  );
}
