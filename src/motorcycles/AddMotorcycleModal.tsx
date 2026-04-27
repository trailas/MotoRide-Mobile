import { Modal, View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";

const CATEGORIES = ["adventure", "sport", "touring", "naked"];

export default function AddMotorcycleModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { refreshMe } = useAuth();
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const { colors } = useTheme();

  const [form, setForm] = useState<any>({
    nickname: "",
    category: "",
    make: "",
    model: "",
    year: "",
    color: "",
  });

  async function save() {
    await apiFetch("/me/motorcycles", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        year: form.year ? Number(form.year) : undefined,
      }),
    });

    await refreshMe(); // keep mobile + web in sync
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            Add motorcycle
          </Text>

          {/* Nickname */}
          <TextInput
            placeholder="Nickname *"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            value={form.nickname}
            onChangeText={(v) => setForm({ ...form, nickname: v })}
          />

          {/* Category dropdown */}
          <Pressable
            style={[
              styles.select,
              { backgroundColor: colors.surfaceAlt },
            ]}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Text
              style={[
                styles.selectText,
                { color: form.category ? colors.text : colors.textMuted },
              ]}
            >
              {form.category || "Select category *"}
            </Text>
          </Pressable>

          {/* Make */}
          <TextInput
            placeholder="Make"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            value={form.make}
            onChangeText={(v) => setForm({ ...form, make: v })}
          />

          {/* Model */}
          <TextInput
            placeholder="Model"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            value={form.model}
            onChangeText={(v) => setForm({ ...form, model: v })}
          />

          {/* Year */}
          <TextInput
            placeholder="Year"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            keyboardType="numeric"
            value={form.year}
            onChangeText={(v) => setForm({ ...form, year: v })}
          />

          {/* Actions */}
          <Pressable
            onPress={save}
            style={[
              styles.save,
              { backgroundColor: colors.accent },
            ]}
          >
            <Text style={styles.saveText}>Save</Text>
          </Pressable>

          <Pressable onPress={onClose}>
            <Text style={[styles.cancel, { color: colors.textMuted }]}>
              Cancel
            </Text>
          </Pressable>
        </View>

        {/* ===== CATEGORY PICKER ===== */}
        <Modal visible={showCategoryPicker} transparent animationType="fade">
          <Pressable
            style={styles.backdrop}
            onPress={() => setShowCategoryPicker(false)}
          >
            <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  style={styles.option}
                  onPress={() => {
                    setForm({ ...form, category: c });
                    setShowCategoryPicker(false);
                  }}
                >
                  <Text style={[styles.optionText, { color: colors.text }]}>
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Modal>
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
  title: { color: "#fff", fontSize: 20, fontWeight: "800", marginBottom: 12 },
  input: {
    backgroundColor: "#1B1B22",
    borderRadius: 12,
    padding: 12,
    color: "#fff",
    marginBottom: 8,
  },
  category: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#1B1B22",
    marginBottom: 6,
  },
  categoryActive: {
    borderWidth: 1,
    borderColor: "#22c55e",
  },
  categoryText: { color: "#fff" },
  save: {
    marginTop: 12,
    backgroundColor: "#22c55e",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: { fontWeight: "800" },
  cancel: { textAlign: "center", color: "#9CA3AF", marginTop: 10 },

  select: {
    backgroundColor: "#1B1B22",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    },

    selectText: {
    color: "#fff",
    fontWeight: "600",
    },

    sheet: {
    backgroundColor: "#0F0F14",
    borderRadius: 14,
    padding: 8,
    },

    option: {
    padding: 14,
    borderRadius: 10,
    },

    optionText: {
    color: "#fff",
    fontSize: 16,
    },

});
