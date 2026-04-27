import React, { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../theme/ThemeContext";

export function CollapsibleCard({
  title,
  open,
  onToggle,
  children,
  summary,
}: {
  title: string;
  summary?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => [
          styles.header,
          pressed && styles.pressed,
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>

          {summary ? (
            <Text style={[styles.summary, { color: colors.textMuted }]}>
              {summary}
            </Text>
          ) : null}
        </View>

        <Text style={[styles.chevron, { color: colors.textMuted }]}>
          {open ? "˅" : "›"}
        </Text>
      </Pressable>

      {open ? (
        <View style={styles.body}>
          {children}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 16,
    backgroundColor: "#0B0B10",
    borderWidth: 1,
    borderColor: "#1B1B22",
    overflow: "hidden",
    marginBottom: 12,
  },
  header: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  pressed: { opacity: 0.85 },
  title: { color: "white", fontSize: 15, fontWeight: "700" },
  summary: { color: "#A1A1AA", fontSize: 12, marginTop: 4 },
  chevron: { color: "#6B7280", fontSize: 26, lineHeight: 26, paddingLeft: 10 },
  body: { paddingHorizontal: 14, paddingBottom: 14 },
});
