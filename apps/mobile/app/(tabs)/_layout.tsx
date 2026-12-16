import { Tabs } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.muted,
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: "#FFFFFF",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarLabel: "Home" }} />
      <Tabs.Screen
        name="bookings"
        options={{ title: "My Bookings", tabBarLabel: "My Bookings" }}
      />
      <Tabs.Screen
        name="notifications"
        options={{ title: "Notifications", tabBarLabel: "Notifications" }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", tabBarLabel: "Profile" }}
      />
    </Tabs>
  );
}
