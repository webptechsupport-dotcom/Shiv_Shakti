import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "@shiv-shakti/config";

export default function MobileSupportScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Help &amp; Customer Support</Text>
      <Text style={styles.body}>
        Submit support requests or track ticket assistance directly with Shiv Shakti Travels (`/api/v1/support`).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  body: { fontSize: 13, color: COLORS.muted },
});
