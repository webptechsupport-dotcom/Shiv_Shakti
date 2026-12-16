import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "@shiv-shakti/config";

export default function MobileNotificationsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Journey &amp; Booking Alerts</Text>
        <Text style={styles.body}>
          Push notifications from Expo Notifications appear here when bookings
          are confirmed, journeys are reminded, or refunds are processed.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 6 },
  title: { color: COLORS.primary, fontSize: 16, fontWeight: "800" },
  body: { color: COLORS.muted, fontSize: 13, lineHeight: 19 },
});
