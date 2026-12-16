import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobilePaymentStatusScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Verified</Text>
      <Pressable style={styles.btn} onPress={() => router.replace("/booking/confirmation")}>
        <Text style={styles.btnText}>View Booking Confirmation</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.success, textAlign: "center" },
  btn: { backgroundColor: COLORS.primary, borderRadius: 12, padding: 14, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
});
