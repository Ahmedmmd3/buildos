import { Feather } from "@expo/vector-icons";
import { useListOrders } from "@workspace/api-client-react";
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

type Order = {
  id: number;
  referenceNumber?: string | null;
  status: string;
  type?: string | null;
  totalAmount?: number | null;
  supplierName?: string | null;
  orderDate?: string | null;
};

function StatusBadge({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const colorMap: Record<string, string> = {
    draft: colors.mutedForeground,
    submitted: colors.info,
    approved: colors.success,
    rejected: colors.destructive,
    delivered: colors.primary,
    rfq: colors.warning,
    purchase: colors.success,
  };
  const c = colorMap[status] ?? colors.mutedForeground;
  return (
    <View style={{ backgroundColor: c + "22", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: c, fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" }}>
        {status}
      </Text>
    </View>
  );
}

const STATUS_FILTERS = ["all", "draft", "submitted", "approved", "delivered", "rejected"];

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useI18n();
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, refetch } = useListOrders();

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const filtered = (data ?? []).filter((o) => {
    if (statusFilter === "all") return true;
    return o.status === statusFilter;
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
    cardHeader: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    cardRef: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    cardRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 6,
      marginTop: 6,
    },
    cardMeta: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    totalBadge: {
      backgroundColor: colors.accent + "22",
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      alignSelf: "flex-start",
      marginTop: 8,
    },
    totalText: {
      fontSize: 13,
      color: colors.accent,
      fontFamily: "Inter_700Bold",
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

  const renderItem = ({ item }: { item: Order }) => {
    const ref = item.referenceNumber ?? `Order #${item.id}`;
    const date = item.orderDate ? new Date(item.orderDate).toLocaleDateString() : null;
    const total = item.totalAmount != null ? `$${Number(item.totalAmount).toLocaleString()}` : null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardRef}>{ref}</Text>
          <StatusBadge status={item.status} colors={colors} />
        </View>
        {item.supplierName ? (
          <View style={styles.cardRow}>
            <Feather name="truck" size={12} color={colors.mutedForeground} />
            <Text style={styles.cardMeta}>{item.supplierName}</Text>
          </View>
        ) : null}
        {item.type ? (
          <View style={styles.cardRow}>
            <Feather name="tag" size={12} color={colors.mutedForeground} />
            <Text style={styles.cardMeta}>{item.type.toUpperCase()}</Text>
          </View>
        ) : null}
        {date ? (
          <View style={styles.cardRow}>
            <Feather name="calendar" size={12} color={colors.mutedForeground} />
            <Text style={styles.cardMeta}>{date}</Text>
          </View>
        ) : null}
        {total ? (
          <View style={styles.totalBadge}>
            <Text style={styles.totalText}>{total}</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("orders")}</Text>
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
                  {s === "all" ? "All" : s}
                </Text>
              </View>
            )}
          />
        }
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
        }
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="package" size={40} color={colors.mutedForeground} />
            <Text style={styles.emptyText}>{t("noOrders")}</Text>
          </View>
        }
      />
    </View>
  );
}
