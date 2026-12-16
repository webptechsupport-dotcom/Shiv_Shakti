import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobileBookingConfirmationScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Booking Confirmed</Text>
      <Text style={styles.body}>Your digital ticket and PNR are ready.</Text>
      <Pressable style={styles.btn} onPress={() => router.push("/ticket/SST-DEMO")}>
        <Text style={styles.btnText}>Open Digital Ticket</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.primary, textAlign: "center" },
  body: { fontSize: 14, color: COLORS.muted, textAlign: "center" },
  btn: { backgroundColor: COLORS.accent, borderRadius: 12, padding: 14, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
});
