import { View, Text, Pressable, StyleSheet } from "react-native";
import MotorcycleCard from "./MotorcycleCard";
import { useTheme } from "../theme/ThemeContext";

export default function MotorcycleList({
  motorcycles,
  onAdd,
  onUpload,
  onEdit,
}: {
  motorcycles: any[];
  onAdd: () => void;
  onUpload: (motorcycle: any) => void;
  onEdit: (motorcycle: any) => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          My motorcycles
        </Text>

        <Pressable onPress={onAdd}>
          <Text style={[styles.add, { color: colors.accent }]}>
            + Add motorcycle
          </Text>
        </Pressable>
      </View>

      {motorcycles.map((m) => (
        <MotorcycleCard
          key={m.id}
          motorcycle={m}
          onUpload={onUpload}
          onEdit={onEdit}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "700" },
  add: { color: "#22c55e", fontWeight: "700" },
});
