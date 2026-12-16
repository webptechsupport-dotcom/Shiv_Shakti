import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { BRAND, COLORS } from "@shiv-shakti/config";

export default function OnboardingScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>{BRAND.name}</Text>
      <Text style={styles.headline}>{BRAND.heroHeadline}</Text>
      <Text style={styles.body}>{BRAND.heroSubcopy}</Text>
      <Pressable style={styles.btn} onPress={() => router.replace("/(tabs)")}>
        <Text style={styles.btnText}>Get Started</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary, justifyContent: "center", padding: 28, gap: 14 },
  brand: { color: "#FDBA74", fontWeight: "800", letterSpacing: 2, fontSize: 12 },
  headline: { color: "#FFFFFF", fontSize: 30, fontWeight: "800" },
  body: { color: "#CBD5E1", fontSize: 15, lineHeight: 22 },
  btn: { marginTop: 20, backgroundColor: COLORS.accent, borderRadius: 14, padding: 16, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
});
