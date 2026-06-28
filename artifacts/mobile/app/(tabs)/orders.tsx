import { Feather } from "@expo/vector-icons";
import { useCreateOrder, useListOrders } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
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
const ORDER_TYPES = ["rfq", "purchase"];
const ORDER_ROLES = ["admin", "contractor", "supplier"] as const;

type FormErrors = { supplierName?: string; total?: string };

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useI18n();
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalVisible, setModalVisible] = useState(false);

  const [formType, setFormType] = useState<"rfq" | "purchase">("rfq");
  const [formSupplierName, setFormSupplierName] = useState("");
  const [formTotal, setFormTotal] = useState("");
  const [formItemsCount, setFormItemsCount] = useState("");
  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { data, isLoading, refetch } = useListOrders();
  const createMutation = useCreateOrder();

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const filtered = (data ?? []).filter((o) => {
    if (statusFilter === "all") return true;
    return o.status === statusFilter;
  });

  const canCreate = user && (ORDER_ROLES as readonly string[]).includes(user.role);

  function resetForm() {
    setFormType("rfq");
    setFormSupplierName("");
    setFormTotal("");
    setFormItemsCount("");
    setTypePickerOpen(false);
    setFormErrors({});
  }

  function openModal() {
    resetForm();
    setModalVisible(true);
  }

  function validate(): boolean {
    const errs: FormErrors = {};
    if (!formSupplierName.trim()) errs.supplierName = t("fieldRequired");
    if (!formTotal.trim() || isNaN(Number(formTotal)) || Number(formTotal) <= 0) {
      errs.total = t("fieldRequired");
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    try {
      await createMutation.mutateAsync({
        data: {
          type: formType,
          supplierName: formSupplierName.trim(),
          total: Number(formTotal),
          itemsCount: formItemsCount.trim() ? Number(formItemsCount) : undefined,
          status: "submitted",
        },
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setModalVisible(false);
      resetForm();
      refetch();
    } catch {
      Alert.alert(t("error"), "Failed to submit order.");
    }
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPadding,
      paddingHorizontal: 20,
      paddingBottom: 12,
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    title: { fontSize: 26, fontFamily: "Inter_700Bold", color: colors.foreground },
    newBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    newBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.primaryForeground },
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
    },
    filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterText: { fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground },
    filterTextActive: { color: colors.primaryForeground },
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
    cardRef: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    cardRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 6,
      marginTop: 6,
    },
    cardMeta: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    totalBadge: {
      backgroundColor: colors.accent + "22",
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      alignSelf: "flex-start",
      marginTop: 8,
    },
    totalText: { fontSize: 13, color: colors.accent, fontFamily: "Inter_700Bold" },
    emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 60 },
    emptyText: { color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 15, marginTop: 12 },
    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
    sheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: "90%",
    },
    sheetHandle: {
      width: 40,
      height: 4,
      backgroundColor: colors.border,
      borderRadius: 2,
      alignSelf: "center",
      marginTop: 12,
      marginBottom: 4,
    },
    sheetHeader: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sheetTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground },
    formScroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
    label: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 6,
      textAlign: isRTL ? "right" : "left",
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: colors.radius,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      textAlign: isRTL ? "right" : "left",
      marginBottom: 4,
    },
    inputError: { borderColor: colors.destructive },
    errorText: { fontSize: 11, color: colors.destructive, fontFamily: "Inter_400Regular", marginBottom: 8 },
    fieldGroup: { marginBottom: 14 },
    typeRow: { flexDirection: "row", gap: 10 },
    typeChip: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: colors.radius,
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    typeChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground },
    typeChipTextActive: { color: colors.primaryForeground },
    btnRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 10,
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: insets.bottom + 16,
    },
    cancelBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: colors.radius,
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cancelBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    submitBtn: {
      flex: 2,
      paddingVertical: 14,
      borderRadius: colors.radius,
      alignItems: "center",
      backgroundColor: colors.primary,
    },
    submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.primaryForeground },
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
        {canCreate && (
          <TouchableOpacity style={styles.newBtn} onPress={openModal} activeOpacity={0.8}>
            <Feather name="plus" size={14} color={colors.primaryForeground} />
            <Text style={styles.newBtnText}>{t("newOrder")}</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 90, flexGrow: 1 }}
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

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
            <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheet}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>{t("newOrder")}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} hitSlop={12}>
                  <Feather name="x" size={20} color={colors.foreground} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("orderType")}</Text>
                  <View style={styles.typeRow}>
                    {ORDER_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[styles.typeChip, formType === type && styles.typeChipActive]}
                        onPress={() => setFormType(type as "rfq" | "purchase")}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.typeChipText, formType === type && styles.typeChipTextActive]}>
                          {type.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("supplier")}</Text>
                  <TextInput
                    style={[styles.input, formErrors.supplierName && styles.inputError]}
                    value={formSupplierName}
                    onChangeText={setFormSupplierName}
                    placeholder="e.g. Al-Rashid Materials"
                    placeholderTextColor={colors.mutedForeground}
                  />
                  {formErrors.supplierName && <Text style={styles.errorText}>{formErrors.supplierName}</Text>}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("totalAmount")}</Text>
                  <TextInput
                    style={[styles.input, formErrors.total && styles.inputError]}
                    value={formTotal}
                    onChangeText={setFormTotal}
                    placeholder="0.00"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="decimal-pad"
                  />
                  {formErrors.total && <Text style={styles.errorText}>{formErrors.total}</Text>}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("itemsCount")}</Text>
                  <TextInput
                    style={styles.input}
                    value={formItemsCount}
                    onChangeText={setFormItemsCount}
                    placeholder="e.g. 10"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="number-pad"
                  />
                </View>
              </ScrollView>

              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)} activeOpacity={0.8}>
                  <Text style={styles.cancelBtnText}>{t("cancel")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.submitBtn, createMutation.isPending && { opacity: 0.6 }]}
                  onPress={handleSubmit}
                  disabled={createMutation.isPending}
                  activeOpacity={0.8}
                >
                  <Text style={styles.submitBtnText}>
                    {createMutation.isPending ? t("submitting") : t("submit")}
                  </Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
