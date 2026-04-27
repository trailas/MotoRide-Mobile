import React from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  FlatList,
} from "react-native";
import { useTheme } from "../theme/ThemeContext";

const API_BASE = process.env.EXPO_PUBLIC_API_URL as string;

type Motorcycle = {
  id: string;
  nickname: string;
  iconKey?: string | null;
};

export default function SelectMotorcycleModal({
  visible,
  motorcycles,
  activeBikeId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  motorcycles: Motorcycle[];
  activeBikeId: string | null;
  onSelect: (m: Motorcycle) => void;
  onClose: () => void;
}) {
  
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Select your current motorcycle
            </Text>

            <Pressable onPress={onClose}>
              <Text style={[styles.close, { color: colors.textMuted }]}>
                ✕
              </Text>
            </Pressable>
          </View>

          {/* Grid */}
          <FlatList
            data={motorcycles}
            numColumns={2}
            keyExtractor={(m) => m.id}
            columnWrapperStyle={{ gap: 12 }}
            contentContainerStyle={{ gap: 12 }}
            renderItem={({ item }) => {
              const selected = item.id === activeBikeId;
              const imageUrl = item.iconKey
                ? `${API_BASE}/public/uploads/${item.iconKey}`
                : null;

              return (
                <Pressable
                  onPress={() => {
                    console.log("SELECT MOTORCYCLE:", item.id);
                    onSelect(item);
                  }}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: selected
                        ? colors.accent
                        : colors.border,
                    },
                    selected && {
                      borderWidth: 2,
                      backgroundColor: colors.accentSoft,
                    },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View
                    style={[
                      styles.imageWrap,
                      { backgroundColor: colors.background },
                    ]}
                  >
                    {imageUrl ? (
                      <Image
                        source={{ uri: imageUrl }}
                        style={styles.image}
                      />
                    ) : (
                      <Text style={styles.emoji}>🏍</Text>
                    )}
                  </View>

                  <View style={styles.cardBody}>
                    <Text
                      style={[
                        styles.nickname,
                        { color: colors.text },
                      ]}
                    >
                      {item.nickname}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );

}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    width: "92%",
    maxHeight: "80%",
    backgroundColor: "#09090b",
    borderRadius: 16,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  title: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  close: {
    color: "#a1a1aa",
    fontSize: 18,
  },
  card: {
    flex: 1,
    minHeight: 160,
    backgroundColor: "#18181b",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#27272a",
  },
  cardSelected: {
    borderColor: "#22c55e",
    borderWidth: 2,
  },
  imageWrap: {
    aspectRatio: 3 / 2,
    backgroundColor: "#0b0b0f",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  emoji: {
    fontSize: 28,
  },
  cardBody: {
    padding: 10,
  },
  nickname: {
    color: "white",
    fontSize: 13,
    fontWeight: "600",
  },
});
