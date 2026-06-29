import { Feather } from "@expo/vector-icons";
import {
  getListProjectTasksQueryKey,
  useGetProject,
  useListProjectTasks,
  useUpdateProject,
  useUpdateTask,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useI18n, type TranslationKey } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { EvidenceHistoryPanel } from "@/components/EvidenceHistoryPanel";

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

function StatusBadge({
  status,
  colors,
  testID,
}: {
  status: string;
  colors: ReturnType<typeof useColors>;
  testID?: string;
}) {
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
      <Text testID={testID} style={{ color: c, fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" }}>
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
      testID="progress-slider"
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

interface EvidenceModalProps {
  visible: boolean;
  taskTitle: string;
  onSubmit: (note: string, photoUri: string | null) => void;
  onSkip: () => void;
  onClose: () => void;
  colors: ReturnType<typeof useColors>;
  t: ReturnType<typeof useI18n>["t"];
  isUploading: boolean;
  isRetry?: boolean;
}

function EvidenceModal({
  visible,
  taskTitle,
  onSubmit,
  onSkip,
  onClose,
  colors,
  t,
  isUploading,
  isRetry,
}: EvidenceModalProps) {
  const [note, setNote] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      const cam = await ImagePicker.requestCameraPermissionsAsync();
      if (!cam.granted) return;
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.7,
        allowsEditing: true,
        aspect: [4, 3],
      });
      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = () => {
    onSubmit(note, photoUri);
  };

  const handleClose = () => {
    setNote("");
    setPhotoUri(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={handleClose}
        />
        <View style={{
          backgroundColor: colors.card,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 24,
          paddingBottom: Platform.OS === "ios" ? 40 : 24,
          gap: 16,
        }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>
                {t("evidenceTitle")}
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                {taskTitle}
              </Text>
            </View>
            <Pressable onPress={handleClose} style={{ padding: 4 }}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <Text style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
            {t("evidenceSubtitle")}
          </Text>

          {isRetry && (
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              backgroundColor: colors.destructive + "18",
              borderRadius: 10,
              padding: 10,
            }}>
              <Feather name="alert-circle" size={14} color={colors.destructive} />
              <Text style={{ fontSize: 12, color: colors.destructive, fontFamily: "Inter_500Medium", flex: 1 }}>
                Upload failed. Your note is saved — re-select a photo and try again.
              </Text>
            </View>
          )}

          <View>
            <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
              {t("evidenceNote")}
            </Text>
            <TextInput
              style={{
                backgroundColor: colors.background,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
                fontSize: 14,
                fontFamily: "Inter_400Regular",
                color: colors.foreground,
                minHeight: 80,
                textAlignVertical: "top",
              }}
              placeholder={t("evidenceNotePlaceholder")}
              placeholderTextColor={colors.mutedForeground}
              value={note}
              onChangeText={setNote}
              multiline
              maxLength={500}
            />
          </View>

          <Pressable
            onPress={handlePickPhoto}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              backgroundColor: colors.background,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: photoUri ? colors.primary : colors.border,
              padding: 12,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            {photoUri ? (
              <>
                <Image
                  source={{ uri: photoUri }}
                  style={{ width: 48, height: 48, borderRadius: 8 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.primary }}>
                    {t("photoAdded")}
                  </Text>
                  <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    {t("changePhoto")}
                  </Text>
                </View>
                <Feather name="check-circle" size={18} color={colors.primary} />
              </>
            ) : (
              <>
                <View style={{
                  width: 40, height: 40, borderRadius: 8,
                  backgroundColor: colors.muted,
                  alignItems: "center", justifyContent: "center",
                }}>
                  <Feather name="camera" size={18} color={colors.mutedForeground} />
                </View>
                <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground, flex: 1 }}>
                  {t("addPhoto")}
                </Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </>
            )}
          </Pressable>

          <View style={{ flexDirection: "row", gap: 12, marginTop: 4 }}>
            <Pressable
              onPress={onSkip}
              disabled={isUploading}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: "center",
                backgroundColor: colors.muted,
                opacity: pressed || isUploading ? 0.7 : 1,
              })}
            >
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground }}>
                {t("skipEvidence")}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSubmit}
              disabled={isUploading}
              style={({ pressed }) => ({
                flex: 2,
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: "center",
                backgroundColor: colors.primary,
                opacity: pressed || isUploading ? 0.7 : 1,
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
              })}
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Feather name={isRetry ? "refresh-cw" : "check"} size={16} color="#fff" />
              )}
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" }}>
                {isUploading ? t("uploading") : isRetry ? "Retry Upload" : t("submitEvidence")}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

interface EditEvidenceModalProps {
  visible: boolean;
  taskTitle: string;
  initialNote: string;
  initialPhotoUrl: string | null;
  onSave: (note: string, photoUri: string | null, hasNewPhoto: boolean) => void;
  onRemove: () => void;
  onClose: () => void;
  colors: ReturnType<typeof useColors>;
  t: ReturnType<typeof useI18n>["t"];
  isUploading: boolean;
  hideRemove?: boolean;
  taskId: number;
  token: string | null;
  baseUrl: string;
  language: string;
}

function EditEvidenceModal({
  visible,
  taskTitle,
  initialNote,
  initialPhotoUrl,
  onSave,
  onRemove,
  onClose,
  colors,
  t,
  isUploading,
  hideRemove = false,
  taskId,
  token,
  baseUrl,
  language,
}: EditEvidenceModalProps) {
  const [note, setNote] = useState(initialNote);
  const [newPhotoUri, setNewPhotoUri] = useState<string | null>(null);
  const [removedPhoto, setRemovedPhoto] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setNote(initialNote);
      setNewPhotoUri(null);
      setRemovedPhoto(false);
    }
  }, [visible, initialNote]);

  const currentPhotoDisplay = newPhotoUri ?? (removedPhoto ? null : initialPhotoUrl);

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      const cam = await ImagePicker.requestCameraPermissionsAsync();
      if (!cam.granted) return;
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.7,
        allowsEditing: true,
        aspect: [4, 3],
      });
      if (!result.canceled && result.assets.length > 0) {
        setNewPhotoUri(result.assets[0].uri);
        setRemovedPhoto(false);
      }
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets.length > 0) {
      setNewPhotoUri(result.assets[0].uri);
      setRemovedPhoto(false);
    }
  };

  const handleSave = () => {
    onSave(note, newPhotoUri, !!newPhotoUri || removedPhoto);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={handleClose}
        />
        <View style={{
          backgroundColor: colors.card,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 24,
          paddingBottom: Platform.OS === "ios" ? 40 : 24,
          gap: 16,
        }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground }}>
                {hideRemove ? t("addEvidenceTitle") : t("editEvidenceTitle")}
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                {taskTitle}
              </Text>
            </View>
            <Pressable onPress={handleClose} style={{ padding: 4 }}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <Text style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
            {hideRemove ? t("addEvidenceSubtitle") : t("editEvidenceSubtitle")}
          </Text>

          <View>
            <Text style={{ fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
              {t("evidenceNote")}
            </Text>
            <TextInput
              style={{
                backgroundColor: colors.background,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
                fontSize: 14,
                fontFamily: "Inter_400Regular",
                color: colors.foreground,
                minHeight: 80,
                textAlignVertical: "top",
              }}
              placeholder={t("evidenceNotePlaceholder")}
              placeholderTextColor={colors.mutedForeground}
              value={note}
              onChangeText={setNote}
              multiline
              maxLength={500}
            />
          </View>

          <Pressable
            onPress={handlePickPhoto}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              backgroundColor: colors.background,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: currentPhotoDisplay ? colors.primary : colors.border,
              padding: 12,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            {currentPhotoDisplay ? (
              <>
                <Image
                  source={{ uri: currentPhotoDisplay }}
                  style={{ width: 48, height: 48, borderRadius: 8 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.primary }}>
                    {newPhotoUri ? t("photoAdded") : t("existingPhoto")}
                  </Text>
                  <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
                    {t("swapPhoto")}
                  </Text>
                </View>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    setNewPhotoUri(null);
                    setRemovedPhoto(true);
                  }}
                  style={{ padding: 4 }}
                  hitSlop={8}
                >
                  <Feather name="trash-2" size={16} color={colors.destructive} />
                </Pressable>
              </>
            ) : (
              <>
                <View style={{
                  width: 40, height: 40, borderRadius: 8,
                  backgroundColor: colors.muted,
                  alignItems: "center", justifyContent: "center",
                }}>
                  <Feather name="camera" size={18} color={colors.mutedForeground} />
                </View>
                <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground, flex: 1 }}>
                  {t("addPhoto")}
                </Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </>
            )}
          </Pressable>

          <EvidenceHistoryPanel
            taskId={taskId}
            token={token}
            baseUrl={baseUrl}
            t={t}
            language={language}
            colors={colors}
            visible={visible}
          />

          <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
            {!hideRemove && (
              <Pressable
                onPress={onRemove}
                disabled={isUploading}
                style={({ pressed }) => ({
                  paddingVertical: 14,
                  paddingHorizontal: 14,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.destructive + "18",
                  opacity: pressed || isUploading ? 0.7 : 1,
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                <Feather name="trash-2" size={14} color={colors.destructive} />
                <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.destructive }}>
                  {t("removeEvidence")}
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleSave}
              disabled={isUploading}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: "center",
                backgroundColor: colors.primary,
                opacity: pressed || isUploading ? 0.7 : 1,
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
              })}
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Feather name="save" size={16} color="#fff" />
              )}
              <Text style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" }}>
                {isUploading ? t("uploading") : hideRemove ? t("saveEvidence") : t("saveChanges")}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = Number(id);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language } = useI18n();
  const { user, token } = useAuth();

  const canEdit = user?.role === "engineer" || user?.role === "admin" || user?.role === "contractor";

  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: tasksData, isLoading: tasksLoading } = useListProjectTasks(projectId);

  const [localProgress, setLocalProgress] = useState<number | null>(null);
  const [progressSaving, setProgressSaving] = useState(false);
  const saveProgressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [localTaskStatuses, setLocalTaskStatuses] = useState<Record<number, string>>({});
  const [localTaskNotes, setLocalTaskNotes] = useState<Record<number, string>>({});
  const [localTaskPhotos, setLocalTaskPhotos] = useState<Record<number, string>>({});
  const [taskSaving, setTaskSaving] = useState<Record<number, boolean>>({});
  const [photoLoadErrors, setPhotoLoadErrors] = useState<Record<number, boolean>>({});

  const [evidenceModal, setEvidenceModal] = useState<{ taskId: number; currentStatus: string; title: string } | null>(null);
  const [editEvidenceModal, setEditEvidenceModal] = useState<{ taskId: number; note: string; photoUrl: string | null; title: string } | null>(null);
  const [addEvidenceModal, setAddEvidenceModal] = useState<{ taskId: number; title: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(false);
  const [evidenceRetryMode, setEvidenceRetryMode] = useState(false);

  const queryClient = useQueryClient();
  const { mutateAsync: patchProject } = useUpdateProject();
  const { mutateAsync: patchTask } = useUpdateTask();

  const baseUrl = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

  const { pendingCount, pendingKeys, isSyncing, enqueue } = useOfflineQueue({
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
      alignItems: "flex-start",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 12,
    },
    taskTitle: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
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
        // Keep optimistic value shown; queue for offline retry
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

  async function uploadPhoto(uri: string): Promise<string> {
    const base = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
    const filename = uri.split("/").pop() ?? "photo.jpg";
    const contentType = "image/jpeg";

    const urlRes = await fetch(`${base}/api/storage/uploads/request-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ name: filename, size: 0, contentType }),
    });
    if (!urlRes.ok) throw new Error("Failed to request upload URL");

    const { uploadURL, objectPath } = (await urlRes.json()) as { uploadURL: string; objectPath: string };

    const blob = await fetch(uri).then((r) => r.blob());
    const uploadRes = await fetch(uploadURL, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: blob,
    });
    if (!uploadRes.ok) throw new Error("Failed to upload photo");

    return `${base}/api/storage${objectPath}`;
  }

  function handleTaskTap(taskId: number, currentStatus: string, title: string) {
    const isDone = currentStatus === "done" || currentStatus === "completed";
    if (isDone) {
      const localNote = localTaskNotes[taskId] ?? "";
      const localPhoto = localTaskPhotos[taskId] ?? null;
      const task = (tasksData ?? []).find((t) => t.id === taskId);
      const serverNote = task?.note ?? "";
      const serverPhoto = task?.photoUrl ?? null;
      const note = localNote || serverNote;
      const photoUrl = localPhoto || serverPhoto;
      const hasEvidence = !!(note || photoUrl);
      if (hasEvidence) {
        setEditEvidenceModal({ taskId, note, photoUrl, title });
      } else {
        setUploadError(false);
        setAddEvidenceModal({ taskId, title });
      }
      return;
    }
    const next = nextStatus(currentStatus);
    if (next === "done") {
      setUploadError(false);
      setEvidenceRetryMode(false);
      setEvidenceModal({ taskId, currentStatus, title });
    } else {
      void applyTaskUpdate(taskId, currentStatus, next, "", null);
    }
  }

  async function applyEvidenceEdit(
    taskId: number,
    note: string,
    photoUri: string | null,
    hasNewPhoto: boolean,
    removeAll: boolean,
  ) {
    setTaskSaving((prev) => ({ ...prev, [taskId]: true }));
    setUploadError(false);

    let photoUrl: string | null | undefined = undefined;
    let photoUploadFailed = false;

    if (removeAll) {
      photoUrl = null;
    } else if (photoUri) {
      setUploading(true);
      try {
        photoUrl = await uploadPhoto(photoUri);
      } catch {
        // Photo upload failed — remember this so we can still save the note.
        photoUploadFailed = true;
        setUploadError(true);
      }
      setUploading(false);
    } else if (hasNewPhoto) {
      photoUrl = null;
    }

    // Apply optimistic local state — note always, photo only when upload succeeded.
    if (!removeAll) {
      setLocalTaskNotes((prev) => ({ ...prev, [taskId]: note }));
    } else {
      setLocalTaskNotes((prev) => ({ ...prev, [taskId]: "" }));
    }
    if (photoUrl !== undefined) {
      if (photoUrl) {
        setLocalTaskPhotos((prev) => ({ ...prev, [taskId]: photoUrl! }));
      } else {
        setLocalTaskPhotos((prev) => ({ ...prev, [taskId]: "" }));
      }
    }

    // Build patch payload — omit photo when the upload failed so the note can
    // still be queued and synced independently.
    const patchData: { note?: string | null; photoUrl?: string | null } = {};
    if (removeAll) {
      patchData.note = "";
      patchData.photoUrl = null;
    } else {
      patchData.note = note;
      if (!photoUploadFailed && photoUrl !== undefined) {
        patchData.photoUrl = photoUrl;
      }
    }

    // If there is nothing left to sync (photo failed and note is empty), stop.
    const hasPayload =
      patchData.note !== undefined ||
      patchData.photoUrl !== undefined;

    if (!hasPayload) {
      setTaskSaving((prev) => ({ ...prev, [taskId]: false }));
      return;
    }

    try {
      await patchTask({ id: taskId, data: patchData });
      void queryClient.invalidateQueries({ queryKey: getListProjectTasksQueryKey(projectId) });
    } catch {
      enqueue({
        key: `task-evidence:${taskId}`,
        type: "task",
        resourceId: taskId,
        data: patchData,
        timestamp: Date.now(),
      });
    } finally {
      setTaskSaving((prev) => ({ ...prev, [taskId]: false }));
    }
  }

  async function applyTaskUpdate(
    taskId: number,
    currentStatus: string,
    next: string,
    note: string,
    photoUri: string | null,
  ): Promise<boolean> {
    setLocalTaskStatuses((prev) => ({ ...prev, [taskId]: next }));
    setTaskSaving((prev) => ({ ...prev, [taskId]: true }));
    setUploadError(false);

    let photoUrl: string | null = null;
    if (photoUri) {
      setUploading(true);
      try {
        photoUrl = await uploadPhoto(photoUri);
      } catch {
        setUploading(false);
        setTaskSaving((prev) => ({ ...prev, [taskId]: false }));
        setLocalTaskStatuses((prev) => ({ ...prev, [taskId]: currentStatus }));
        setUploadError(true);
        return false;
      }
      setUploading(false);
    }

    if (note) setLocalTaskNotes((prev) => ({ ...prev, [taskId]: note }));
    if (photoUrl) {
      setLocalTaskPhotos((prev) => ({ ...prev, [taskId]: photoUrl! }));
      setPhotoLoadErrors((prev) => ({ ...prev, [taskId]: false }));
    }

    try {
      await patchTask({
        id: taskId,
        data: {
          status: next,
          ...(note ? { note } : {}),
          ...(photoUrl ? { photoUrl } : {}),
        },
      });
      void queryClient.invalidateQueries({ queryKey: getListProjectTasksQueryKey(projectId) });
    } catch {
      // Keep optimistic status shown; queue for offline retry with all evidence fields
      enqueue({
        key: `task:${taskId}`,
        type: "task",
        resourceId: taskId,
        data: {
          status: next,
          ...(note ? { note } : {}),
          ...(photoUrl ? { photoUrl } : {}),
        },
        timestamp: Date.now(),
      });
    } finally {
      setTaskSaving((prev) => ({ ...prev, [taskId]: false }));
    }
    return true;
  }

  const tasks = tasksData ?? [];

  return (
    <>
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
              <Text testID="progress-pct" style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: colors.primary }}>
                {`${displayProgress}%`}
              </Text>
            </View>

            {canEdit ? (
              <>
                <ProgressSlider
                  value={displayProgress}
                  onChange={handleProgressChange}
                  colors={colors}
                />
                <Text testID="drag-hint" style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 6 }}>
                  {t("dragToUpdate")}
                </Text>
              </>
            ) : (
              <View testID="progress-bar-static" style={styles.progressBar}>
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
                <Text testID="tap-hint" style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
                  {t("tapToToggle")}
                </Text>
              )}
            </View>

            {uploadError && (
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: colors.destructive + "18",
                borderRadius: 10,
                padding: 10,
                marginBottom: 12,
              }}>
                <Feather name="alert-circle" size={14} color={colors.destructive} />
                <Text style={{ fontSize: 12, color: colors.destructive, fontFamily: "Inter_500Medium", flex: 1 }}>
                  Photo upload failed. Task status was not changed — please try again.
                </Text>
                <Pressable onPress={() => setUploadError(false)}>
                  <Feather name="x" size={14} color={colors.destructive} />
                </Pressable>
              </View>
            )}

            {tasksLoading ? (
              <ActivityIndicator color={colors.primary} />
            ) : tasks.length > 0 ? (
              tasks.map((task) => {
                const taskTitle = language === "ar" && task.titleAr ? task.titleAr : task.titleEn;
                const effectiveStatus = localTaskStatuses[task.id] ?? task.status;
                const isSaving = taskSaving[task.id] ?? false;
                const isPending =
                  !isSaving &&
                  (pendingKeys.has(`task:${task.id}`) ||
                    pendingKeys.has(`task-evidence:${task.id}`));
                const iconName = taskStatusIcon(effectiveStatus);
                const iconColor =
                  effectiveStatus === "done" || effectiveStatus === "completed"
                    ? colors.success
                    : effectiveStatus === "in-progress" || effectiveStatus === "in_progress"
                    ? colors.warning
                    : colors.mutedForeground;

                const displayNote = localTaskNotes[task.id] ?? task.note;
                const displayPhoto = localTaskPhotos[task.id] ?? task.photoUrl;
                const isDone = effectiveStatus === "done" || effectiveStatus === "completed";

                return (
                  <Pressable
                    key={task.id}
                    testID={`task-row-${task.id}`}
                    style={({ pressed }) => [
                      styles.taskItem,
                      canEdit && pressed && { opacity: 0.6 },
                    ]}
                    onPress={canEdit ? () => handleTaskTap(task.id, effectiveStatus, taskTitle) : undefined}
                    disabled={!canEdit || isSaving}
                  >
                    <View style={{ paddingTop: 2 }}>
                      {isSaving ? (
                        <ActivityIndicator size="small" color={colors.primary} style={{ width: 18, height: 18 }} />
                      ) : (
                        <Feather name={iconName as never} size={18} color={isPending ? colors.warning : iconColor} />
                      )}
                    </View>
                    <View style={{ flex: 1, gap: 6 }}>
                      <Text style={styles.taskTitle} numberOfLines={2}>{taskTitle}</Text>
                      {isDone && displayNote ? (
                        <View>
                          <View style={{
                            flexDirection: "row",
                            alignItems: "flex-start",
                            gap: 6,
                            backgroundColor: colors.muted,
                            borderRadius: 8,
                            padding: 8,
                          }}>
                            <Feather name="file-text" size={12} color={colors.mutedForeground} style={{ marginTop: 1 }} />
                            <Text style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_400Regular", flex: 1 }} numberOfLines={3}>
                              {displayNote}
                            </Text>
                          </View>
                          {task.noteUpdatedAt ? (
                            <Text style={{ fontSize: 10, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                              {t("lastEdited")}: {new Date(task.noteUpdatedAt).toLocaleString(language === "ar" ? "ar-SA" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}
                            </Text>
                          ) : null}
                        </View>
                      ) : null}
                      {isDone && displayPhoto ? (
                        <View>
                          {photoLoadErrors[task.id] ? (
                            <View style={{
                              width: "100%",
                              height: 80,
                              borderRadius: 8,
                              backgroundColor: colors.destructive + "18",
                              borderWidth: 1,
                              borderColor: colors.destructive + "44",
                              alignItems: "center",
                              justifyContent: "center",
                              flexDirection: "row",
                              gap: 8,
                              padding: 12,
                            }}>
                              <Feather name="image" size={16} color={colors.destructive} />
                              <Text style={{ fontSize: 12, color: colors.destructive, fontFamily: "Inter_500Medium", flex: 1 }}>
                                Photo could not be loaded
                              </Text>
                            </View>
                          ) : (
                            <Image
                              source={{ uri: displayPhoto }}
                              style={{ width: "100%", height: 120, borderRadius: 8 }}
                              resizeMode="cover"
                              onError={() => setPhotoLoadErrors((prev) => ({ ...prev, [task.id]: true }))}
                            />
                          )}
                          {task.photoUpdatedAt ? (
                            <Text style={{ fontSize: 10, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                              {t("lastEdited")}: {new Date(task.photoUpdatedAt).toLocaleString(language === "ar" ? "ar-SA" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}
                            </Text>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                    <View style={{ gap: 4, alignItems: "flex-end" }}>
                      {task.priority && <PriorityBadge priority={task.priority} colors={colors} />}
                      {effectiveStatus && (
                        <StatusBadge
                          status={effectiveStatus}
                          colors={colors}
                          testID={`task-status-text-${task.id}`}
                        />
                      )}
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

      {evidenceModal && (
        <EvidenceModal
          visible={!!evidenceModal}
          taskTitle={evidenceModal.title}
          onSubmit={async (note, photoUri) => {
            const { taskId, currentStatus } = evidenceModal;
            setEvidenceRetryMode(false);
            const ok = await applyTaskUpdate(taskId, currentStatus, "done", note, photoUri);
            if (ok) {
              setEvidenceModal(null);
              setEvidenceRetryMode(false);
            } else {
              setEvidenceRetryMode(true);
            }
          }}
          onSkip={() => {
            const { taskId, currentStatus } = evidenceModal;
            setEvidenceModal(null);
            setEvidenceRetryMode(false);
            void applyTaskUpdate(taskId, currentStatus, "done", "", null);
          }}
          onClose={() => {
            setEvidenceModal(null);
            setEvidenceRetryMode(false);
          }}
          colors={colors}
          t={t}
          isUploading={uploading}
          isRetry={evidenceRetryMode}
        />
      )}

      {editEvidenceModal && (
        <EditEvidenceModal
          visible={!!editEvidenceModal}
          taskTitle={editEvidenceModal.title}
          initialNote={editEvidenceModal.note}
          initialPhotoUrl={editEvidenceModal.photoUrl}
          onSave={(note, photoUri, hasNewPhoto) => {
            const { taskId } = editEvidenceModal;
            setEditEvidenceModal(null);
            void applyEvidenceEdit(taskId, note, photoUri, hasNewPhoto, false);
          }}
          onRemove={() => {
            const { taskId } = editEvidenceModal;
            setEditEvidenceModal(null);
            void applyEvidenceEdit(taskId, "", null, false, true);
          }}
          onClose={() => setEditEvidenceModal(null)}
          colors={colors}
          t={t}
          isUploading={uploading}
          taskId={editEvidenceModal.taskId}
          token={token}
          baseUrl={baseUrl}
          language={language}
        />
      )}

      {addEvidenceModal && (
        <EditEvidenceModal
          visible={!!addEvidenceModal}
          taskTitle={addEvidenceModal.title}
          initialNote=""
          initialPhotoUrl={null}
          hideRemove
          onSave={(note, photoUri, hasNewPhoto) => {
            const { taskId } = addEvidenceModal;
            setAddEvidenceModal(null);
            void applyEvidenceEdit(taskId, note, photoUri, hasNewPhoto, false);
          }}
          onRemove={() => {}}
          onClose={() => setAddEvidenceModal(null)}
          colors={colors}
          t={t}
          isUploading={uploading}
          taskId={addEvidenceModal.taskId}
          token={token}
          baseUrl={baseUrl}
          language={language}
        />
      )}
    </>
  );
}
