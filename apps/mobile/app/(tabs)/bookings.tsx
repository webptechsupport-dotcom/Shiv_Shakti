import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { COLORS, formatPaiseToINR } from "@shiv-shakti/config";
import { mobileApi } from "@/lib/api";

export default function MobileBookingsScreen() {
  const router = useRouter();
  const { data, isLoading, error } = useQuery({
    queryKey: ["mobile-bookings"],
    queryFn: () => mobileApi.listMyBookings(),
  });

  return (
    <View style={styles.container}>
      {isLoading && <Text style={styles.info}>Loading your bookings...</Text>}
      {error && (
        <View style={styles.card}>
          <Text style={styles.title}>Sign in to view your bookings</Text>
          <Pressable
            style={styles.btn}
            onPress={() => router.push("/auth/login")}
          >
            <Text style={styles.btnText}>Go to Login</Text>
          </Pressable>
        </View>
      )}
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/ticket/${item.pnr}`)}
          >
            <Text style={styles.pnr}>{item.pnr} • {item.status}</Text>
            <Text style={styles.title}>
              {item.originCityName} → {item.destinationCityName}
            </Text>
            <Text style={styles.meta}>
              {formatPaiseToINR(item.totalFarePaise)} • Seats:{" "}
              {item.seatNumbers.join(", ")}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  info: { color: COLORS.muted, fontSize: 13 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 6 },
  pnr: { color: COLORS.accent, fontSize: 12, fontWeight: "700" },
  title: { color: COLORS.primary, fontSize: 16, fontWeight: "800" },
  meta: { color: COLORS.muted, fontSize: 13 },
  btn: { marginTop: 8, backgroundColor: COLORS.primary, borderRadius: 10, padding: 12, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "700" },
});
