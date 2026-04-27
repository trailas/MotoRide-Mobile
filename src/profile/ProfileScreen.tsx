import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";

import AvatarPicker from "./AvatarPicker";
import RidingStyleSelector from "./RidingStyleSelector";
import PreferencesSection from "./PreferencesSection";
import { CollapsibleCard } from "./components/CollapsibleCard";
import SelectMotorcycleModal from "../motorcycles/SelectMotorcycleModal";
import { apiFetch } from "../api/apiClient";
import MotorcycleList from "../motorcycles/MotorcycleList";
import AddMotorcycleModal from "../motorcycles/AddMotorcycleModal";
import UploadMotorcyclePhotoModal from "../motorcycles/UploadMotorcyclePhotoModal";
import EditMotorcycleModal from "../motorcycles/EditMotorcycleModal";
import { useTheme } from "../theme/ThemeContext";
import { Switch } from "react-native";


/* ================= CONFIG ================= */

const API_BASE = process.env.EXPO_PUBLIC_API_URL as string;

/* ================= HELMETS ================= */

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

/* ================= SCREEN ================= */

export default function ProfileScreen() {
  const { user, loading, logout, refreshMe, updateActiveBikeLocal } = useAuth();
  const { mode, toggleTheme, colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [openStyle, setOpenStyle] = useState(false);
  const [openPrefs, setOpenPrefs] = useState(false);
  const [showBikePicker, setShowBikePicker] = useState(false);
  const [showAddBike, setShowAddBike] = useState(false);
  const [selectedBike, setSelectedBike] = useState<any | null>(null);
  const [showEditBike, setShowEditBike] = useState(false);
  const [showUpload, setShowUpload] = useState(false);


  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={{ color: "#fff" }}>Not logged in</Text>
        </View>
      </SafeAreaView>
    );
  }

  /* ================= DATA ================= */

  const displayName = user.profile?.displayName ?? "Unnamed rider";
  const email = user.email ?? "";

  const avatarUrl = user.profile?.avatarUrl ?? null;
  const helmetKey = useMemo(() => {
    if (!avatarUrl) return null;
    if (avatarUrl.startsWith("/avatars/")) {
      return avatarUrl.replace("/avatars/", "");
    }
    return null;
  }, [avatarUrl]);

  const motorcycles = user.motorcycles ?? [];
  const activeMotorcycleId = user.activeBike?.motorcycleId ?? null;

  const activeMotorcycle = useMemo(() => {
    if (!activeMotorcycleId) return null;
    return motorcycles.find((m) => m.id === activeMotorcycleId) ?? null;
  }, [motorcycles, activeMotorcycleId]);


  const motorcycleImageUrl = useMemo(() => {
    console.log("API BASE:", API_BASE);
    if (!activeMotorcycle?.iconKey || !API_BASE) return null;
    return `${API_BASE}/public/uploads/${activeMotorcycle.iconKey}`;
  }, [activeMotorcycle]);

  async function selectMotorcycle(m: any) {
    console.log("SELECT MOTORCYCLE:", m.id);
    const prevBikeId = activeMotorcycleId;

    updateActiveBikeLocal(m.id);
    setShowBikePicker(false);

    try {
      await apiFetch("/me/active-bike", {
        method: "POST",
        body: JSON.stringify({ motorcycleId: m.id }),
      });

      await refreshMe();
    } catch (e) {
      console.error("Failed to set active bike", e);

      if (prevBikeId) {
        updateActiveBikeLocal(prevBikeId);
      }
    }
  }

  /* ================= UI ================= */

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8 },
        ]}
      >
        {/* ===== HEADER ===== */}
        <View style={styles.header}>
          {/* Helmet */}
          <Pressable
            onPress={() => setShowAvatarPicker((v) => !v)}
            style={({ pressed }) => [
              styles.avatarCircle,
              pressed && { opacity: 0.85 },
            ]}
          >
            {helmetKey && HELMET_ASSETS[helmetKey] ? (
              <Image
                source={HELMET_ASSETS[helmetKey]}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarHint}>Helmet</Text>
            )}
          </Pressable>

          {/* Profile text */}
          <View style={styles.headerText}>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.email}>{email}</Text>
            <Text style={styles.tapHint}>Tap helmet to change</Text>
          </View>

          {/* Motorcycle */}
          <Pressable
            onPress={() => setShowBikePicker(true)}
            style={({ pressed }) => [
              styles.bikeCircle,
              pressed && { opacity: 0.85 },
            ]}
          >
            {motorcycleImageUrl ? (
              <Image
                source={{ uri: motorcycleImageUrl }}
                style={styles.bikeImage}
              />
            ) : (
              <Text style={styles.bikeHint}>🏍</Text>
            )}
          </Pressable>
        </View>

        {showAvatarPicker && (
          <View style={{ marginBottom: 16 }}>
            <AvatarPicker />
          </View>
        )}

        <MotorcycleList
          motorcycles={user.motorcycles}
          onAdd={() => setShowAddBike(true)}
          onUpload={(m) => {
            setSelectedBike(m);
            setShowUpload(true);
          }}
          onEdit={(m) => {
            setSelectedBike(m);
            setShowEditBike(true);
          }}
        />

        <AddMotorcycleModal
          visible={showAddBike}
          onClose={() => setShowAddBike(false)}
        />

        {/* ===== SETTINGS ===== */}

        <CollapsibleCard
          title="Riding style"
          open={openStyle}
          onToggle={() => setOpenStyle((v) => !v)}
          summary="Tap to choose how routes are scored"
        >
          <RidingStyleSelector />
        </CollapsibleCard>

        <CollapsibleCard
          title="Preferences"
          open={openPrefs}
          onToggle={() => setOpenPrefs((v) => !v)}
          summary="Sharing + signals + alerts"
        >
          <PreferencesSection />
        </CollapsibleCard>

        {/* ===== THEME TOGGLE ===== */}
        <View
          style={[
            styles.themeRow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.themeLabel, { color: colors.text }]}>
              Theme
            </Text>
            <Text style={[styles.themeDesc, { color: colors.textMuted }]}>
              Switch between dark and light mode
            </Text>
          </View>

          <Switch
            value={mode === "light"}
            onValueChange={toggleTheme}
          />
        </View>


        {/* ===== LOGOUT ===== */}

        <View style={{ marginTop: 6 }}>
          <Text onPress={logout} style={styles.logout}>
            Log out
          </Text>
        </View>

        <View style={{ height: 22 }} />
      </ScrollView>

      <SelectMotorcycleModal
        visible={showBikePicker}
        motorcycles={motorcycles}
        activeBikeId={activeMotorcycleId}
        onSelect={selectMotorcycle}
        onClose={() => setShowBikePicker(false)}
      />

      <UploadMotorcyclePhotoModal
        visible={showUpload}
        motorcycle={selectedBike}
        onClose={() => {
          setShowUpload(false);
          setSelectedBike(null);
        }}
      />

      <EditMotorcycleModal
        visible={showEditBike}
        motorcycle={selectedBike}
        onClose={() => {
          setShowEditBike(false);
          setSelectedBike(null);
        }}
      />

    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#000" },

  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
  },

  themeLabel: {
    fontWeight: "700",
    fontSize: 14,
  },

  themeDesc: {
    fontSize: 12,
    marginTop: 4,
  },

  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },

  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#14141A",
    borderWidth: 1,
    borderColor: "#1B1B22",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
    resizeMode: "cover",
  },

  avatarHint: {
    color: "#6B7280",
    fontSize: 11,
  },

  headerText: {
    flex: 1,
  },

  name: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
  },

  email: {
    color: "#A1A1AA",
    marginTop: 2,
    fontSize: 13,
  },

  tapHint: {
    color: "#6B7280",
    marginTop: 6,
    fontSize: 12,
  },

  bikeCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#14141A",
    borderWidth: 1,
    borderColor: "#1B1B22",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  bikeImage: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
    resizeMode: "cover",
  },

  bikeHint: {
    fontSize: 18,
  },

  logout: {
    color: "#F87171",
    textAlign: "center",
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#120708",
    borderWidth: 1,
    borderColor: "#2A0F12",
    fontWeight: "700",
  },
});
