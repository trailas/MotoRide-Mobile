import React, { useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";

type RidingStyle = "sport" | "touring" | "scenic" | "beginner";

const OPTIONS: Array<{
  id: RidingStyle;
  title: string;
  desc: string;
}> = [
  {
    id: "sport",
    title: "Sport / Aggressive",
    desc: "Twisty, technical roads. Higher pace, higher tolerance for risk.",
  },
  {
    id: "touring",
    title: "Touring",
    desc: "Balanced comfort and predictability. Road quality matters.",
  },
  {
    id: "scenic",
    title: "Scenic / Relaxed",
    desc: "Views and flow. Avoids stressful sections.",
  },
  {
    id: "beginner",
    title: "Beginner / Cautious",
    desc: "Safety-first. Avoids technical sections and known risks.",
  },
];

export default function RidingStyleSelector() {
  const { user, updateProfileLocal } = useAuth();
  const [saving, setSaving] = useState<RidingStyle | null>(null);
  const { colors } = useTheme();

  const current: RidingStyle | null = useMemo(() => {
    const v = user?.profile?.ridingStyle ?? null;
    if (!v) return null;
    if (v === "sport" || v === "touring" || v === "scenic" || v === "beginner") return v;
    return null;
  }, [user]);

  async function setStyle(style: RidingStyle) {
    if (saving) return;

    setSaving(style);

    try {
      updateProfileLocal({ ridingStyle: style }); // optimistic
      await apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ ridingStyle: style }),
      });
    } catch (e) {
      console.error("Failed to update riding style:", e);
    } finally {
      setSaving(null);
    }
  }

  return (
    <View style={{ gap: 10 }}>
      {OPTIONS.map((opt) => {
        const selected = current === opt.id;
        const isSavingThis = saving === opt.id;

        return (
          <Pressable
            key={opt.id}
            onPress={() => setStyle(opt.id)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: selected
                  ? colors.accentSoft
                  : colors.surface,
                borderColor: selected
                  ? colors.accent
                  : colors.border,
                borderWidth: selected ? 2 : 1,
              },
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.cardTop}>
              <Text
                style={[
                  styles.cardTitle,
                  { color: colors.text },
                ]}
              >
                {opt.title}
              </Text>
              {isSavingThis && <ActivityIndicator />}
            </View>

            <Text
              style={[
                styles.cardDesc,
                { color: colors.textMuted },
              ]}
            >
              {opt.desc}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    backgroundColor: "#0b0b0f",
  },
  cardNormal: { borderColor: "#27272a" },
  cardSelected: { borderColor: "#22c55e", borderWidth: 2, backgroundColor: "rgba(34,197,94,0.18)" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { color: "white", fontWeight: "700", fontSize: 14 },
  cardDesc: { color: "#a1a1aa", marginTop: 6, lineHeight: 18 },
  pressed: { opacity: 0.9 },
});
