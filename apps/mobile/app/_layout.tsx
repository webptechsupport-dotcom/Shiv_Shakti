import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as Notifications from "expo-notifications";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { COLORS } from "@shiv-shakti/config";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());

  useEffect(() => {
    Notifications.requestPermissionsAsync().catch(() => undefined);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ title: "Sign In" }} />
        <Stack.Screen name="auth/register" options={{ title: "Create Account" }} />
        <Stack.Screen name="search/results" options={{ title: "Available Coaches" }} />
        <Stack.Screen name="bus/[tripId]" options={{ title: "Select Seats" }} />
        <Stack.Screen name="checkout/passengers" options={{ title: "Passenger Details" }} />
        <Stack.Screen name="payment/index" options={{ title: "Payment" }} />
        <Stack.Screen name="payment/status" options={{ title: "Payment Status" }} />
        <Stack.Screen name="booking/confirmation" options={{ title: "Booking Confirmed" }} />
        <Stack.Screen name="ticket/[pnr]" options={{ title: "Digital Ticket" }} />
        <Stack.Screen name="booking/[id]/cancel" options={{ title: "Cancel Booking" }} />
        <Stack.Screen name="booking/[id]/refund" options={{ title: "Refund Tracker" }} />
        <Stack.Screen name="support" options={{ title: "Help & Support" }} />
      </Stack>
    </QueryClientProvider>
  );
}
