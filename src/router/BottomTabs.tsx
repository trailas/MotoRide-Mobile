import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, View } from "react-native";
import { useTheme } from "../theme/ThemeContext";

/* Screens */
import ProfileScreen from "../profile/ProfileScreen";
import NavigationPage from "../map-navigation/screens/NavigationPage";

/* Placeholder for future groups page */
function GroupsPlaceholder() {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600" }}>
        Groups — coming soon
      </Text>
    </View>
  );
}

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom ? insets.bottom : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profile",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22, color }}>👤</Text>
          ),
        }}
      />

      {/* MAIN / NAVIGATION */}
      <Tab.Screen
        name="Ride"
        component={NavigationPage}
        options={{
          tabBarLabel: "Ride",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>🏍</Text>
          ),
        }}
      />

      {/* GROUPS */}
      <Tab.Screen
        name="Groups"
        component={GroupsPlaceholder}
        options={{
          tabBarLabel: "Groups",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22, color }}>👥</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
