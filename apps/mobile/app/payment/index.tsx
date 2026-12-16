import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobilePaymentScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Gateway (Test Mode)</Text>
      <Text style={styles.body}>
        Integrated with Razorpay Test Adapter via `/api/v1/payments/create-order`.
      </Text>
      <Pressable
        style={styles.btn}
        onPress={() => router.replace("/payment/status")}
      >
        <Text style={styles.btnText}>Complete Test Payment</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  body: { fontSize: 13, color: COLORS.muted },
  btn: { backgroundColor: COLORS.accent, borderRadius: 12, padding: 14, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
});
