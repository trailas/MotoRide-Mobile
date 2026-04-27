import { View, Text, Image, StyleSheet, Pressable } from "react-native";
import { useTheme } from "../theme/ThemeContext";

const API_BASE = process.env.EXPO_PUBLIC_API_URL;

export default function MotorcycleCard({
  motorcycle,
  onUpload,
  onEdit,
}: {
  motorcycle: any;
  onUpload: (motorcycle: any) => void;
  onEdit: (motorcycle: any) => void;
}) {
  const image = motorcycle.iconKey && API_BASE
    ? `${API_BASE}/public/uploads/${motorcycle.iconKey}`
    : null;
  
  const { colors } = useTheme();

 return (
    <Pressable
      onPress={() => onEdit(motorcycle)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surfaceAlt },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View
        style={[
          styles.imageWrap,
          { backgroundColor: colors.background },
        ]}
      >
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <Text style={styles.placeholder}>🏍</Text>
        )}
      </View>

      {!motorcycle.iconKey && (
        <Pressable onPress={() => onUpload(motorcycle)}>
          <Text style={[styles.upload, { color: colors.accent }]}>
            Upload photo
          </Text>
        </Pressable>
      )}

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>
          {motorcycle.nickname}
        </Text>

        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {motorcycle.make} {motorcycle.model} ({motorcycle.year})
        </Text>

        <Text style={[styles.category, { color: colors.accent }]}>
          {motorcycle.category}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#14141A",
    marginBottom: 12,
  },
  imageWrap: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#000",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholder: { fontSize: 24 },
  info: { flex: 1 },
  name: { color: "#fff", fontWeight: "700" },
  meta: { color: "#9CA3AF", fontSize: 12 },
  category: { color: "#22c55e", fontSize: 12 },

  upload: {
    color: "#22c55e",
    fontSize: 12,
    marginTop: 6,
    fontWeight: "600",
  },

});
