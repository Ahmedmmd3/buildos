import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";

function SettingRow({
  icon,
  label,
  value,
  onPress,
  rightElement,
  colors,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  const inner = (
    <View style={{
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    }}>
      <View style={{
        width: 34,
        height: 34,
        borderRadius: 9,
        backgroundColor: colors.muted,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
      }}>
        <Feather name={icon as never} size={16} color={colors.foreground} />
      </View>
      <Text style={{ flex: 1, fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground }}>
        {label}
      </Text>
      {rightElement ?? (
        <>
          {value && (
            <Text style={{ fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, marginRight: 6 }}>
              {value}
            </Text>
          )}
          {onPress && <Feather name="chevron-right" size={16} color={colors.mutedForeground} />}
        </>
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        {inner}
      </Pressable>
    );
  }
  return inner;
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { t, language, setLanguage, isRTL } = useI18n();

  const topPadding = insets.top + (Platform.OS === "web" ? 67 : 0) + 16;

  const roleLabel =
    user?.role === "admin"
      ? t("admin")
      : user?.role === "engineer"
      ? t("engineer")
      : user?.role === "contractor"
      ? t("contractor")
      : user?.role === "client"
      ? t("clientRole")
      : t("supplierRole");

  const handleLogout = () => {
    Alert.alert(t("logout"), "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: t("logout"),
        style: "destructive",
        onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPadding,
      paddingHorizontal: 20,
      paddingBottom: 24,
      alignItems: "center",
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    avatarText: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
    name: {
      fontSize: 20,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 4,
    },
    roleBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary + "22",
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 5,
    },
    roleText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.primary,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 8,
      marginHorizontal: 20,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    card: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    logoutBtn: {
      marginHorizontal: 20,
      backgroundColor: colors.destructive + "18",
      borderRadius: colors.radius,
      padding: 16,
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: colors.destructive + "40",
    },
    logoutText: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.destructive,
    },
  });

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name ?? "—"}</Text>
        <View style={styles.roleBadge}>
          <Feather name="shield" size={12} color={colors.primary} />
          <Text style={styles.roleText}>{roleLabel}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <SettingRow icon="mail" label={t("email")} value={user?.email ?? "—"} colors={colors} />
          <SettingRow icon="shield" label={t("role")} value={roleLabel} colors={colors} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("language")}</Text>
        <View style={styles.card}>
          <SettingRow
            icon="globe"
            label={t("english")}
            colors={colors}
            rightElement={
              <Switch
                value={language === "en"}
                onValueChange={() => setLanguage("en")}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.primaryForeground}
              />
            }
          />
          <SettingRow
            icon="globe"
            label={t("arabic")}
            colors={colors}
            rightElement={
              <Switch
                value={language === "ar"}
                onValueChange={() => setLanguage("ar")}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.primaryForeground}
              />
            }
          />
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.7 : 1 }]}
        onPress={handleLogout}
        testID="logout-button"
      >
        <Feather name="log-out" size={18} color={colors.destructive} />
        <Text style={styles.logoutText}>{t("logout")}</Text>
      </Pressable>
    </ScrollView>
  );
}
