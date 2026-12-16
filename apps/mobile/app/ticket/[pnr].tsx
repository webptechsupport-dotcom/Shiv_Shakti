import { Pressable, Share, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobileTicketScreen() {
  const router = useRouter();
  const { pnr } = useLocalSearchParams<{ pnr: string }>();

  const onShare = async () => {
    await Share.share({
      message: `Shiv Shakti Travels Ticket PNR: ${pnr}`,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.pnr}>PNR: {pnr}</Text>
        <Text style={styles.title}>SHIV SHAKTI TRAVELS</Text>
        <Text style={styles.body}>Digital Boarding Pass &amp; Verification Reference</Text>
      </View>
      <Pressable style={styles.btn} onPress={onShare}>
        <Text style={styles.btnText}>Share Ticket</Text>
      </Pressable>
      <Pressable style={styles.outlineBtn} onPress={() => router.push(`/booking/${pnr}/cancel`)}>
        <Text style={styles.outlineText}>Request Cancellation</Text>
      </Pressable>
      <Pressable style={styles.outlineBtn} onPress={() => router.push(`/booking/${pnr}/refund`)}>
        <Text style={styles.outlineText}>Track Refund Status</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12 },
  card: { backgroundColor: COLORS.primary, borderRadius: 18, padding: 20, gap: 6 },
  pnr: { color: "#FDBA74", fontWeight: "800", fontSize: 13 },
  title: { color: "#FFFFFF", fontWeight: "800", fontSize: 20 },
  body: { color: "#CBD5E1", fontSize: 13 },
  btn: { backgroundColor: COLORS.accent, borderRadius: 12, padding: 14, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
  outlineBtn: { borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 12, padding: 14, alignItems: "center" },
  outlineText: { color: COLORS.primary, fontWeight: "700" },
});
