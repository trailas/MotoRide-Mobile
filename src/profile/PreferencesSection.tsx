import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import * as SecureStore from "expo-secure-store";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";

type LocationShareMode = "friends" | "off";
type GroupSignalsMode = "all" | "friends" | "off";

const PREF_KEYS = {
  groupSignalsMode: "pref_group_signals_mode",
  audioEnabled: "pref_audio_enabled",
  visualEnabled: "pref_visual_enabled",
};

async function getPref(key: string, fallback: string) {
  const v = await SecureStore.getItemAsync(key);
  return v ?? fallback;
}

async function setPref(key: string, value: string) {
  await SecureStore.setItemAsync(key, value);
}

function Segmented({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <View style={styles.segmentWrap}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              styles.segment,
              selected ? styles.segmentSelected : styles.segmentNormal,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function PreferencesSection() {
  const { user, updateProfileLocal } = useAuth();
  const { colors } = useTheme();

  // backend preference
  const backendShareMode: LocationShareMode =
    (user?.profile?.locationShareMode as LocationShareMode) ?? "friends";

  const [shareMode, setShareMode] = useState<LocationShareMode>(backendShareMode);

  // local preferences (until backend stores them)
  const [groupSignalsMode, setGroupSignalsMode] = useState<GroupSignalsMode>("friends");
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [visualEnabled, setVisualEnabled] = useState(true);

  useEffect(() => {
    setShareMode(backendShareMode);
  }, [backendShareMode]);

  useEffect(() => {
    (async () => {
      const gsm = (await getPref(PREF_KEYS.groupSignalsMode, "friends")) as GroupSignalsMode;
      const a = (await getPref(PREF_KEYS.audioEnabled, "1")) === "1";
      const v = (await getPref(PREF_KEYS.visualEnabled, "1")) === "1";
      setGroupSignalsMode(gsm);
      setAudioEnabled(a);
      setVisualEnabled(v);
    })();
  }, []);

  async function persistShareMode(mode: LocationShareMode) {
    setShareMode(mode);

    // optimistic update user context immediately
    updateProfileLocal({ locationShareMode: mode });

    try {
      await apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ locationShareMode: mode }),
      });
    } catch (e) {
      console.error("Failed to update locationShareMode:", e);
    }
  }

  async function persistGroupMode(mode: GroupSignalsMode) {
    setGroupSignalsMode(mode);
    await setPref(PREF_KEYS.groupSignalsMode, mode);
  }

  async function persistAudio(v: boolean) {
    setAudioEnabled(v);
    await setPref(PREF_KEYS.audioEnabled, v ? "1" : "0");
  }

  async function persistVisual(v: boolean) {
    setVisualEnabled(v);
    await setPref(PREF_KEYS.visualEnabled, v ? "1" : "0");
  }

  return (
    <View style={{ gap: 14 }}>
      {/* Location sharing (backend) */}
      <View>
        <Text style={[styles.label, { color: colors.text }]}>
          Location sharing
        </Text>
        <Text style={[styles.desc, { color: colors.textMuted }]}>
          Controls who can see you on the map when sharing is enabled.
        </Text>

        <Segmented
          value={shareMode}
          onChange={(v) => persistShareMode(v as LocationShareMode)}
          options={[
            { value: "friends", label: "Friends" },
            { value: "off", label: "Off" },
          ]}
        />
      </View>

      {/* Group signals scope (local for now) */}
      <View>
        <Text style={[styles.label, { color: colors.text }]}>
          Group signals visibility
        </Text>
        <Text style={[styles.desc, { color: colors.textMuted }]}>
          For group rides: receive signals from everyone, only friends, or no one.
        </Text>

        <Segmented
          value={groupSignalsMode}
          onChange={(v) => persistGroupMode(v as GroupSignalsMode)}
          options={[
            { value: "all", label: "All" },
            { value: "friends", label: "Friends" },
            { value: "off", label: "Off" },
          ]}
        />
      </View>

      {/* Audio / Visual toggles */}
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, { color: colors.text }]}>
            Audio alerts
          </Text>
          <Text style={[styles.desc, { color: colors.textMuted }]}>
            Curve warnings, hazards, group signals.
          </Text>
        </View>
        <Switch
          value={audioEnabled}
          onValueChange={persistAudio}
          trackColor={{ false: colors.border, true: colors.accentSoft }}
          thumbColor={audioEnabled ? colors.accent : colors.textMuted}
        />
      </View>

      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, { color: colors.text }]}>
            Visual alerts
          </Text>
          <Text style={[styles.desc, { color: colors.textMuted }]}>
            On-screen banners and markers.
          </Text>
        </View>
        <Switch
          value={visualEnabled}
          onValueChange={persistVisual}
          trackColor={{ false: colors.border, true: colors.accentSoft }}
          thumbColor={visualEnabled ? colors.accent : colors.textMuted}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: "white", fontWeight: "700", fontSize: 14 },
  desc: { color: "#a1a1aa", marginTop: 4, marginBottom: 10, lineHeight: 18 },

  segmentWrap: {
    flexDirection: "row",
    backgroundColor: "#0b0b0f",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#27272a",
    overflow: "hidden",
  },
  segment: { flex: 1, paddingVertical: 10, alignItems: "center", justifyContent: "center" },
  segmentNormal: { backgroundColor: "transparent" },
  segmentSelected: { backgroundColor: "rgba(34,197,94,0.24)" },
  segmentText: { color: "#a1a1aa", fontWeight: "700" },
  segmentTextSelected: { color: "white" },

  toggleRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingVertical: 6,
  },
  pressed: { opacity: 0.9 },
});
