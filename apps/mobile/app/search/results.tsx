import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { COLORS, formatPaiseToINR } from "@shiv-shakti/config";
import { mobileApi } from "@/lib/api";

export default function MobileSearchResultsScreen() {
  const router = useRouter();
  const { from = "DEL", to = "DHM", date = "" } = useLocalSearchParams<{
    from?: string;
    to?: string;
    date?: string;
  }>();

  const { data, isLoading } = useQuery({
    queryKey: ["mobile-trips", from, to, date],
    queryFn: () => mobileApi.searchTrips({ from, to, date }),
  });

  return (
    <View style={styles.container}>
      {isLoading && <Text style={styles.meta}>Searching available coaches...</Text>}
      <FlatList
        data={data ?? []}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ gap: 12 }}
        ListEmptyComponent={
          !isLoading ? <Text style={styles.meta}>No trips found for this route.</Text> : null
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/bus/${item.id}`)}
          >
            <Text style={styles.title}>{item.busName}</Text>
            <Text style={styles.meta}>
              {item.originCity.name} → {item.destinationCity.name} • {item.availableSeatsCount} seats left
            </Text>
            <Text style={styles.fare}>From {formatPaiseToINR(item.baseFarePaise)}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 6 },
  title: { fontSize: 16, fontWeight: "800", color: COLORS.primary },
  meta: { fontSize: 13, color: COLORS.muted },
  fare: { fontSize: 15, fontWeight: "800", color: COLORS.accent },
});
