import { Modal, View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";

export default function UploadMotorcyclePhotoModal({
  visible,
  motorcycle,
  onClose,
  onUploaded,
}: {
  visible: boolean;
  motorcycle: any | null;
  onClose: () => void;
  onUploaded?: (newIconKey: string) => void;
}) {
  const { refreshMe } = useAuth();
  const [uploading, setUploading] = useState(false);
  const { colors } = useTheme();

  if (!motorcycle) return null;

  async function pickAndUpload() {
    const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        quality: 0.85,
    });



    if (res.canceled) return;

    const asset = res.assets[0];
    setUploading(true);

    const form = new FormData();
    form.append("file", {
      uri: asset.uri,
      name: "motorcycle.jpg",
      type: "image/jpeg",
    } as any);

    try {
          const resUpload = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/api/v1/me/motorcycles/${motorcycle.id}/image`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${await import("../auth/tokenStore").then(m => m.getToken())}`,
        },
        body: form,
      }
    );

    if (!resUpload.ok) {
      throw new Error("Upload failed");
    }

    const updatedMotorcycle = await resUpload.json();

    /**
     * updatedMotorcycle.iconKey === "motorcycles/xxxx.jpg"
     */
    onUploaded?.(updatedMotorcycle.iconKey);

    await refreshMe();
    onClose();

    } catch (e) {
      console.error("Upload failed", e);
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            Upload photo
          </Text>

          <Pressable
            onPress={pickAndUpload}
            style={[
              styles.button,
              { backgroundColor: colors.accent },
            ]}
          >
            {uploading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.buttonText}>
                Choose from gallery
              </Text>
            )}
          </Pressable>

          <Pressable onPress={onClose}>
            <Text style={[styles.cancel, { color: colors.textMuted }]}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    padding: 16,
  },
  modal: {
    backgroundColor: "#0F0F14",
    borderRadius: 16,
    padding: 16,
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#22c55e",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    fontWeight: "700",
  },
  cancel: {
    marginTop: 10,
    textAlign: "center",
    color: "#9CA3AF",
  },
});
