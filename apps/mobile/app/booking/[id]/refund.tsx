import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobileRefundScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Refund Status — {id}</Text>
      <Text style={styles.body}>
        Track refund lifecycle states (`REQUESTED` → `PROCESSING` → `PROCESSED`) synced from `/api/v1/refunds/:id`.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  body: { fontSize: 13, color: COLORS.muted },
});
