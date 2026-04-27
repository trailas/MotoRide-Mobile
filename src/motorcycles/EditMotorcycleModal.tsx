import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import UploadMotorcyclePhotoModal from "./UploadMotorcyclePhotoModal";
import { useTheme } from "../theme/ThemeContext";

const API_BASE = process.env.EXPO_PUBLIC_API_URL as string;
const CATEGORIES = ["adventure", "sport", "touring", "naked"];

type Props = {
  visible: boolean;
  motorcycle: any | null;
  onClose: () => void;
};

export default function EditMotorcycleModal({
  visible,
  motorcycle,
  onClose,
}: Props) {
  const { refreshMe } = useAuth();
  const { colors } = useTheme();

  const [form, setForm] = useState({
    nickname: "",
    category: "",
    make: "",
    model: "",
    year: undefined as number | undefined,
    color: "",
  });

  const [saving, setSaving] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [imageVersion, setImageVersion] = useState(0);
  const [localIconKey, setLocalIconKey] = useState<string | null>(null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [errors, setErrors] = useState<{ nickname?: string; category?: string }>({});


  /* ================= PREFILL ================= */

  useEffect(() => {
    if (!motorcycle) return;

    setForm({
      nickname: motorcycle.nickname ?? "",
      category: motorcycle.category ?? "",
      make: motorcycle.make ?? "",
      model: motorcycle.model ?? "",
      year: motorcycle.year ?? undefined,
      color: motorcycle.color ?? "",
    });
    setLocalIconKey(null);
    setImageVersion(0);
  }, [motorcycle]);

  /* ================= IMAGE ================= */

  const iconKeyToShow = localIconKey ?? motorcycle?.iconKey ?? null;

  const imageUrl = useMemo(() => {
    if (!iconKeyToShow || !API_BASE) return null;
        return `${API_BASE}/public/uploads/${iconKeyToShow}?v=${imageVersion}`;
  }, [iconKeyToShow, imageVersion]);


  /* ================= ACTIONS ================= */

  async function save() {
    if (!motorcycle) return;

    const nextErrors: { nickname?: string; category?: string } = {};
    if (!form.nickname.trim()) nextErrors.nickname = "mandatory";
    if (!form.category.trim()) nextErrors.category = "mandatory";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
        await apiFetch(`/me/motorcycles/${motorcycle.id}`, {
        method: "PATCH",
        body: JSON.stringify({
            ...form,
            year: form.year ?? undefined,
        }),
        });

        await refreshMe();
        onClose();
    } finally {
        setSaving(false);
    }
  }


  async function remove() {
    if (!motorcycle) return;
    setSaving(true);
    try {
      await apiFetch(`/me/motorcycles/${motorcycle.id}`, {
        method: "DELETE",
      });


      await refreshMe();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  /* ================= UI ================= */

  return (
    <Modal visible={visible && !!motorcycle} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>

          {/* ===== IMAGE HEADER ===== */}
          <Pressable
            style={[styles.imageWrap, { backgroundColor: colors.background }]}
            onPress={() => setShowUpload(true)}
          >
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={{ fontSize: 36 }}>🏍</Text>
              </View>
            )}

            <View style={styles.overlay}>
              <Text style={[styles.overlayText, { color: colors.textMuted }]}>
                Tap to change photo
              </Text>
            </View>
          </Pressable>

          {/* ===== FORM ===== */}

          <Text style={[styles.title, { color: colors.text }]}>
            Edit motorcycle
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
              errors.nickname && styles.inputError,
            ]}
            placeholder="Nickname *"
            placeholderTextColor={colors.textMuted}
            value={form.nickname}
            onChangeText={(v) => {
              setForm({ ...form, nickname: v });
              if (errors.nickname) {
                setErrors((prev) => ({ ...prev, nickname: undefined }));
              }
            }}
          />

          {errors.nickname ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              This field is mandatory
            </Text>
          ) : null}

          <Pressable
            style={[
              styles.select,
              {
                backgroundColor: colors.surfaceAlt,
              },
              errors.category && styles.inputError,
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

          {errors.category ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              This field is mandatory
            </Text>
          ) : null}

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            placeholder="Make"
            placeholderTextColor={colors.textMuted}
            value={form.make}
            onChangeText={(v) => setForm({ ...form, make: v })}
          />

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            placeholder="Model"
            placeholderTextColor={colors.textMuted}
            value={form.model}
            onChangeText={(v) => setForm({ ...form, model: v })}
          />

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
            ]}
            placeholder="Year"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={form.year ? String(form.year) : ""}
            onChangeText={(v) =>
              setForm({
                ...form,
                year: v ? Number(v) : undefined,
              })
            }
          />

          {/* ===== ACTIONS ===== */}

          <Pressable
            style={[
              styles.save,
              { backgroundColor: colors.accent },
              saving && { opacity: 0.6 },
            ]}
            onPress={save}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.saveText}>Save changes</Text>
            )}
          </Pressable>

          <Pressable
            style={[
              styles.delete,
              { borderColor: colors.danger },
              saving && { opacity: 0.6 },
            ]}
            onPress={remove}
            disabled={saving}
          >
            <Text style={[styles.deleteText, { color: colors.danger }]}>
              Delete motorcycle
            </Text>
          </Pressable>

          <Pressable onPress={onClose}>
            <Text style={[styles.cancel, { color: colors.textMuted }]}>
              Cancel
            </Text>
          </Pressable>
        </View>

        {/* ===== UPLOAD MODAL ===== */}
        <UploadMotorcyclePhotoModal
          visible={showUpload}
          motorcycle={motorcycle}
          onClose={() => setShowUpload(false)}
          onUploaded={async (newIconKey) => {
            setLocalIconKey(newIconKey);
            setImageVersion((v) => v + 1);
            await refreshMe();
          }}
        />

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
                    setErrors((prev) => ({ ...prev, category: undefined }));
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

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    padding: 16,
  },

  modal: {
    backgroundColor: "#0B0B0E",
    padding: 16,
    paddingBottom: 32,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 14,
  },

  imageWrap: {
    height: 180,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: "#000",
  },

  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },

  overlayText: {
    color: "#E5E7EB",
    fontWeight: "600",
    fontSize: 14,
  },

  input: {
    backgroundColor: "#14141A",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#fff",
    marginBottom: 10,
  },

  save: {
    backgroundColor: "#22c55e",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  saveText: {
    color: "#000",
    fontWeight: "800",
  },

  delete: {
    backgroundColor: "#120708",
    borderColor: "#2A0F12",
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  deleteText: {
    color: "#F87171",
    fontWeight: "700",
  },

  cancel: {
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 14,
  },

  inputError: {
  borderWidth: 1,
  borderColor: "#EF4444",
},

errorText: {
  color: "#EF4444",
  marginTop: -6,
  marginBottom: 10,
  fontSize: 12,
  fontWeight: "600",
},

select: {
  backgroundColor: "#14141A",
  borderRadius: 14,
  padding: 14,
  marginBottom: 10,
},

selectText: {
  color: "#fff",
  fontWeight: "600",
},

sheet: {
  backgroundColor: "#0B0B0E",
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
