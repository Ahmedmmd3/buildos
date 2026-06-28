import { Feather } from "@expo/vector-icons";
import { useListServiceRequests, useListServiceTypes } from "@workspace/api-client-react";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";

type ServiceRequest = {
  id: number;
  titleEn?: string | null;
  titleAr?: string | null;
  status: string;
  requestedAt?: string | null;
  serviceTypeId?: number | null;
};

function StatusBadge({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const colorMap: Record<string, string> = {
    pending: colors.warning,
    "in-progress": colors.info,
    "in_progress": colors.info,
    completed: colors.success,
    rejected: colors.destructive,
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

const STATUS_FILTERS = ["all", "pending", "in-progress", "completed", "rejected"];

export default function ServicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language, titleKey, isRTL } = useI18n();
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, refetch } = useListServiceRequests({});
  const { data: types } = useListServiceTypes();

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const typeMap = Object.fromEntries((types ?? []).map((t) => [t.id, t]));

  const filtered = (data ?? []).filter((s) => {
    if (statusFilter === "all") return true;
    return s.status === statusFilter || s.status === statusFilter.replace("-", "_");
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
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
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
    cardTitle: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 8,
      textAlign: isRTL ? "right" : "left",
    },
    cardRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    cardMeta: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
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

  const renderItem = ({ item }: { item: ServiceRequest }) => {
    const svcType = item.serviceTypeId ? typeMap[item.serviceTypeId] : null;
    const title = item.titleAr && language === "ar" ? item.titleAr : (item.titleEn ?? `Request #${item.id}`);
    const typeLabel = svcType
      ? (language === "ar" && svcType.nameAr ? svcType.nameAr : svcType.nameEn)
      : null;

    const date = item.requestedAt
      ? new Date(item.requestedAt).toLocaleDateString()
      : null;

    return (
      <View style={styles.card}>
        <View style={[styles.cardRow, { marginBottom: 8 }]}>
          <Text style={styles.cardTitle} numberOfLines={1}>{title}</Text>
          <StatusBadge status={item.status} colors={colors} />
        </View>
        <View style={styles.cardRow}>
          {typeLabel ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Feather name="tag" size={12} color={colors.mutedForeground} />
              <Text style={styles.cardMeta}>{typeLabel}</Text>
            </View>
          ) : <View />}
          {date ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Feather name="calendar" size={12} color={colors.mutedForeground} />
              <Text style={styles.cardMeta}>{date}</Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("services")}</Text>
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
              <View
                style={[styles.filterChip, s === statusFilter && styles.filterChipActive]}
                onTouchEnd={() => setStatusFilter(s)}
              >
                <Text style={[styles.filterText, s === statusFilter && styles.filterTextActive]}>
                  {s === "all" ? "All" : s.replace(/-|_/g, " ")}
                </Text>
              </View>
            )}
          />
        }
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
        }
        scrollEnabled={filtered.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="tool" size={40} color={colors.mutedForeground} />
            <Text style={styles.emptyText}>{t("noServices")}</Text>
          </View>
        }
      />
    </View>
  );
}
