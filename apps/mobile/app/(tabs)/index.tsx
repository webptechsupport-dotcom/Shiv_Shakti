import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { BRAND, COLORS } from "@shiv-shakti/config";

export default function MobileHomeScreen() {
  const router = useRouter();
  const [from, setFrom] = useState("DEL");
  const [to, setTo] = useState("DHM");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.tagline}>{BRAND.tagline}</Text>
        <Text style={styles.headline}>{BRAND.heroHeadline}</Text>
        <Text style={styles.sub}>{BRAND.heroSubcopy}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>From City Code</Text>
        <TextInput style={styles.input} value={from} onChangeText={setFrom} />

        <Text style={styles.label}>To City Code</Text>
        <TextInput style={styles.input} value={to} onChangeText={setTo} />

        <Text style={styles.label}>Journey Date (YYYY-MM-DD)</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} />

        <Pressable
          style={styles.cta}
          onPress={() =>
            router.push({ pathname: "/search/results", params: { from, to, date } })
          }
        >
          <Text style={styles.ctaText}>Search Buses</Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.secondaryBtn}
        onPress={() => router.push("/onboarding")}
      >
        <Text style={styles.secondaryText}>View App Onboarding</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 16 },
  hero: { backgroundColor: COLORS.primary, borderRadius: 20, padding: 20 },
  tagline: { color: "#FDBA74", fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  headline: { color: "#FFFFFF", fontSize: 24, fontWeight: "800", marginTop: 6 },
  sub: { color: "#CBD5E1", fontSize: 13, marginTop: 6, lineHeight: 19 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 10 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.text },
  input: { borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 10, padding: 10, fontSize: 14 },
  cta: { backgroundColor: COLORS.accent, borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 6 },
  ctaText: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
  secondaryBtn: { alignItems: "center", padding: 12 },
  secondaryText: { color: COLORS.secondary, fontWeight: "700", fontSize: 13 },
});
