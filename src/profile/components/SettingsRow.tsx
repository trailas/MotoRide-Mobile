import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../theme/ThemeContext";

export function SettingsRow({
  title,
  value,
  onPress,
  subtitle,
}: {
  title: string;
  value?: string;
  subtitle?: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.left}>
        <Text style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>

        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.right}>
        {value ? (
          <Text
            style={[styles.value, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {value}
          </Text>
        ) : null}

        <Text style={[styles.chevron, { color: colors.textMuted }]}>
          ›
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "#0B0B10",
    borderWidth: 1,
    borderColor: "#1B1B22",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  pressed: { opacity: 0.85 },
  left: { flex: 1, paddingRight: 12 },
  title: { color: "white", fontSize: 15, fontWeight: "600" },
  subtitle: { color: "#A1A1AA", fontSize: 12, marginTop: 4 },
  right: { flexDirection: "row", alignItems: "center", gap: 10 },
  value: { color: "#D4D4D8", fontSize: 13, maxWidth: 160 },
  chevron: { color: "#6B7280", fontSize: 26, lineHeight: 26 },
});
