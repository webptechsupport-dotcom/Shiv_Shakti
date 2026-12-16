import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { COLORS, formatPaiseToINR } from "@shiv-shakti/config";
import { mobileApi } from "@/lib/api";

export default function MobileBusSeatSelectionScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: seats } = useQuery({
    queryKey: ["mobile-trip-seats", tripId],
    queryFn: () => mobileApi.getTripSeats(tripId!),
    enabled: Boolean(tripId),
  });

  const toggle = (id: string, status: string) => {
    if (status !== "AVAILABLE") return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleLock = async () => {
    if (!tripId || selectedIds.length === 0) return;
    const hold = await mobileApi.createSeatHold(
      { tripId, tripSeatIds: selectedIds },
      `mob-hold-${Date.now()}`
    );
    router.push({
      pathname: "/checkout/passengers",
      params: { holdId: hold.id, holdToken: hold.holdToken },
    });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={seats ?? []}
        numColumns={3}
        keyExtractor={(s) => s.id}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 80 }}
        renderItem={({ item }) => {
          const isSel = selectedIds.includes(item.id);
          return (
            <Pressable
              onPress={() => toggle(item.id, item.status)}
              style={[
                styles.seat,
                isSel
                  ? styles.seatSelected
                  : item.status !== "AVAILABLE"
                  ? styles.seatBlocked
                  : styles.seatAvailable,
              ]}
            >
              <Text style={isSel ? styles.textWhite : styles.textDark}>
                {item.seatNumber}
              </Text>
              <Text style={[styles.fare, isSel && styles.textWhite]}>
                {formatPaiseToINR(item.farePaise)}
              </Text>
            </Pressable>
          );
        }}
      />

      {selectedIds.length > 0 && (
        <Pressable style={styles.cta} onPress={handleLock}>
          <Text style={styles.ctaText}>
            Continue ({selectedIds.length} Seat{selectedIds.length > 1 ? "s" : ""})
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  seat: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: "center" },
  seatAvailable: { backgroundColor: "#FFFFFF", borderColor: "#CBD5E1" },
  seatSelected: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  seatBlocked: { backgroundColor: "#E2E8F0", borderColor: "#CBD5E1" },
  textWhite: { color: "#FFFFFF", fontWeight: "800" },
  textDark: { color: COLORS.primary, fontWeight: "800" },
  fare: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  cta: { position: "absolute", bottom: 20, left: 16, right: 16, backgroundColor: COLORS.accent, borderRadius: 14, padding: 16, alignItems: "center" },
  ctaText: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
});
