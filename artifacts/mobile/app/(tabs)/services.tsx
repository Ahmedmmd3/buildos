import { Feather } from "@expo/vector-icons";
import {
  useCreateServiceRequest,
  useListServiceRequests,
  useListServiceTypes,
} from "@workspace/api-client-react";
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

type ServiceRequest = {
  id: number;
  titleEn?: string | null;
  titleAr?: string | null;
  status: string;
  requestedAt?: string | null;
  serviceTypeId?: number | null;
};

type ServiceType = {
  id: number;
  nameEn: string;
  nameAr?: string | null;
};

function StatusBadge({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const colorMap: Record<string, string> = {
    pending: colors.warning,
    "in-progress": colors.info,
    in_progress: colors.info,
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

const SERVICE_ROLES = ["admin", "client", "engineer"] as const;

type FormErrors = { titleEn?: string; titleAr?: string; clientName?: string };

export default function ServicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language, titleKey, isRTL } = useI18n();
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalVisible, setModalVisible] = useState(false);

  const [formTitleEn, setFormTitleEn] = useState("");
  const [formTitleAr, setFormTitleAr] = useState("");
  const [formDescEn, setFormDescEn] = useState("");
  const [formClientName, setFormClientName] = useState(user?.name ?? "");
  const [formServiceTypeId, setFormServiceTypeId] = useState<number | null>(null);
  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { data, isLoading, refetch } = useListServiceRequests({});
  const { data: types } = useListServiceTypes();
  const createMutation = useCreateServiceRequest();

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const typeMap = Object.fromEntries((types ?? []).map((t) => [t.id, t]));

  const filtered = (data ?? []).filter((s) => {
    if (statusFilter === "all") return true;
    return s.status === statusFilter || s.status === statusFilter.replace("-", "_");
  });

  const canCreate = user && (SERVICE_ROLES as readonly string[]).includes(user.role);

  function resetForm() {
    setFormTitleEn("");
    setFormTitleAr("");
    setFormDescEn("");
    setFormClientName(user?.name ?? "");
    setFormServiceTypeId(null);
    setTypePickerOpen(false);
    setFormErrors({});
  }

  function openModal() {
    resetForm();
    setModalVisible(true);
  }

  function validate(): boolean {
    const errs: FormErrors = {};
    if (!formTitleEn.trim()) errs.titleEn = t("fieldRequired");
    if (!formTitleAr.trim()) errs.titleAr = t("fieldRequired");
    if (!formClientName.trim()) errs.clientName = t("fieldRequired");
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    const selectedType = formServiceTypeId ? typeMap[formServiceTypeId] : null;
    try {
      await createMutation.mutateAsync({
        data: {
          titleEn: formTitleEn.trim(),
          titleAr: formTitleAr.trim(),
          descriptionEn: formDescEn.trim() || undefined,
          clientName: formClientName.trim(),
          serviceType: selectedType?.nameEn ?? "General",
        },
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setModalVisible(false);
      resetForm();
      refetch();
    } catch {
      Alert.alert(t("error"), "Failed to submit service request.");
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
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    newBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    newBtnText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.primaryForeground,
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
    cardMeta: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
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
    pickerBtn: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: colors.radius,
      paddingHorizontal: 14,
      paddingVertical: 12,
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    pickerBtnText: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground },
    pickerBtnPlaceholder: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    pickerDropdown: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: colors.radius,
      marginTop: 4,
      overflow: "hidden",
    },
    pickerOption: {
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    pickerOptionText: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground },
    pickerOptionActive: { color: colors.primary },
    pickerOptionPlaceholder: { color: colors.mutedForeground },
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

  const renderItem = ({ item }: { item: ServiceRequest }) => {
    const svcType = item.serviceTypeId ? typeMap[item.serviceTypeId] : null;
    const title = item.titleAr && language === "ar" ? item.titleAr : (item.titleEn ?? `Request #${item.id}`);
    const typeLabel = svcType
      ? (language === "ar" && svcType.nameAr ? svcType.nameAr : svcType.nameEn)
      : null;
    const date = item.requestedAt ? new Date(item.requestedAt).toLocaleDateString() : null;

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

  const selectedTypeName = formServiceTypeId
    ? (language === "ar" && (typeMap[formServiceTypeId] as ServiceType | undefined)?.nameAr
        ? (typeMap[formServiceTypeId] as ServiceType).nameAr!
        : (typeMap[formServiceTypeId] as ServiceType | undefined)?.nameEn ?? null)
    : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("services")}</Text>
        {canCreate && (
          <TouchableOpacity style={styles.newBtn} onPress={openModal} activeOpacity={0.8}>
            <Feather name="plus" size={14} color={colors.primaryForeground} />
            <Text style={styles.newBtnText}>{t("newRequest")}</Text>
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
                <Text style={styles.sheetTitle}>{t("newRequest")}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} hitSlop={12}>
                  <Feather name="x" size={20} color={colors.foreground} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("serviceType")}</Text>
                  <TouchableOpacity
                    style={styles.pickerBtn}
                    onPress={() => setTypePickerOpen((v) => !v)}
                    activeOpacity={0.8}
                  >
                    <Text style={selectedTypeName ? styles.pickerBtnText : styles.pickerBtnPlaceholder}>
                      {selectedTypeName ?? t("selectType")}
                    </Text>
                    <Feather name={typePickerOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
                  </TouchableOpacity>
                  {typePickerOpen && (
                    <View style={styles.pickerDropdown}>
                      <TouchableOpacity
                        style={styles.pickerOption}
                        onPress={() => { setFormServiceTypeId(null); setTypePickerOpen(false); }}
                      >
                        <Text style={[styles.pickerOptionText, styles.pickerOptionPlaceholder]}>{t("selectType")}</Text>
                      </TouchableOpacity>
                      {(types ?? []).map((st) => (
                        <TouchableOpacity
                          key={st.id}
                          style={styles.pickerOption}
                          onPress={() => { setFormServiceTypeId(st.id); setTypePickerOpen(false); }}
                        >
                          <Text style={[
                            styles.pickerOptionText,
                            formServiceTypeId === st.id && { color: colors.primary, fontFamily: "Inter_600SemiBold" },
                          ]}>
                            {language === "ar" && st.nameAr ? st.nameAr : st.nameEn}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("titleEnLabel")}</Text>
                  <TextInput
                    style={[styles.input, formErrors.titleEn && styles.inputError]}
                    value={formTitleEn}
                    onChangeText={setFormTitleEn}
                    placeholder="e.g. Electrical inspection"
                    placeholderTextColor={colors.mutedForeground}
                  />
                  {formErrors.titleEn && <Text style={styles.errorText}>{formErrors.titleEn}</Text>}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("titleArLabel")}</Text>
                  <TextInput
                    style={[styles.input, formErrors.titleAr && styles.inputError]}
                    value={formTitleAr}
                    onChangeText={setFormTitleAr}
                    placeholder="مثال: فحص كهربائي"
                    placeholderTextColor={colors.mutedForeground}
                    textAlign="right"
                  />
                  {formErrors.titleAr && <Text style={styles.errorText}>{formErrors.titleAr}</Text>}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("clientNameLabel")}</Text>
                  <TextInput
                    style={[styles.input, formErrors.clientName && styles.inputError]}
                    value={formClientName}
                    onChangeText={setFormClientName}
                    placeholder="Client name"
                    placeholderTextColor={colors.mutedForeground}
                  />
                  {formErrors.clientName && <Text style={styles.errorText}>{formErrors.clientName}</Text>}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t("descriptionLabel")}</Text>
                  <TextInput
                    style={[styles.input, { height: 80, textAlignVertical: "top" }]}
                    value={formDescEn}
                    onChangeText={setFormDescEn}
                    placeholder="Additional details..."
                    placeholderTextColor={colors.mutedForeground}
                    multiline
                    numberOfLines={3}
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
