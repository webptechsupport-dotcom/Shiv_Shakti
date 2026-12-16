import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobileCancelScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cancel Booking {id}</Text>
      <Text style={styles.body}>
        Refund eligibility is evaluated by the operator-configured cancellation policy on `/api/v1/bookings/:id/cancel`.
      </Text>
      <Pressable style={styles.btn} onPress={() => router.replace(`/booking/${id}/refund`)}>
        <Text style={styles.btnText}>Confirm Cancellation Request</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  body: { fontSize: 13, color: COLORS.muted },
  btn: { backgroundColor: COLORS.error, borderRadius: 12, padding: 14, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
});
