import React, { useMemo, useState } from "react";
import { View, Text, Pressable, Image, StyleSheet, ActivityIndicator } from "react-native";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";

const AVATARS = [
  "helmet-01.png",
  "helmet-02.png",
  "helmet-03.png",
  "helmet-04.png",
  "helmet-05.png",
  "helmet-06.png",
  "helmet-07.png",
  "helmet-08.png",
];

const HELMET_ASSETS: Record<string, any> = {
  "helmet-01.png": require("../../assets/avatars/helmet-01.png"),
  "helmet-02.png": require("../../assets/avatars/helmet-02.png"),
  "helmet-03.png": require("../../assets/avatars/helmet-03.png"),
  "helmet-04.png": require("../../assets/avatars/helmet-04.png"),
  "helmet-05.png": require("../../assets/avatars/helmet-05.png"),
  "helmet-06.png": require("../../assets/avatars/helmet-06.png"),
  "helmet-07.png": require("../../assets/avatars/helmet-07.png"),
  "helmet-08.png": require("../../assets/avatars/helmet-08.png"),
};

export default function AvatarPicker() {
  const { user, updateProfileLocal } = useAuth();
  const [saving, setSaving] = useState(false);
  const { colors } = useTheme();

  const selectedUrl = user?.profile?.avatarUrl ?? null;


  const selectedFile = useMemo(() => {
    if (!selectedUrl) return null;
    if (selectedUrl.startsWith("/avatars/")) return selectedUrl.replace("/avatars/", "");
    return null;
  }, [selectedUrl]);

  async function selectAvatar(file: string) {
    const avatarUrl = `/avatars/${file}`;
    setSaving(true);

    try {
      await apiFetch("/me/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ avatarUrl }),
      });

      updateProfileLocal({ avatarUrl });

    } catch (e) {
      console.error("Failed to update avatar:", e);
    } finally {
      setSaving(false);
    }
  }


  return (
    <View>
      <View style={styles.row}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          Choose your helmet
        </Text>

        {saving && (
          <View style={styles.savingRow}>
            <ActivityIndicator />
            <Text style={[styles.savingText, { color: colors.textMuted }]}>
              Saving
            </Text>
          </View>
        )}
      </View>

      <View style={styles.grid}>
        {AVATARS.map((file) => {
          const selected = selectedFile === file;

          return (
            <Pressable
              key={file}
              disabled={saving}
              onPress={() => selectAvatar(file)}
              style={({ pressed }) => [
                styles.item,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: selected
                    ? colors.accent
                    : colors.border,
                },
                selected && {
                  borderWidth: 2,
                },
                pressed && styles.pressed,
              ]}
            >
              <Image source={HELMET_ASSETS[file]} style={styles.img} />

              {selected && (
                <View
                  style={[
                    styles.selectedOverlay,
                    { backgroundColor: colors.accentSoft },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { color: "#a1a1aa", fontSize: 13, marginBottom: 10 },
  savingRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  savingText: { color: "#a1a1aa", fontSize: 12 },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  item: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#18181b",
  },
  itemNormal: { borderColor: "#27272a" },
  itemSelected: { borderColor: "#22c55e" },
  img: { width: "100%", height: "100%", resizeMode: "cover" },
  selectedOverlay: { position: "absolute", inset: 0, backgroundColor: "rgba(34,197,94,0.18)" },
  pressed: { opacity: 0.85 },
});
