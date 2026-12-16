import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";
import { clearAccessToken } from "@/lib/api";

export default function MobileProfileScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Account &amp; Support</Text>
        <Pressable style={styles.btn} onPress={() => router.push("/auth/login")}>
          <Text style={styles.btnText}>Sign In / Switch Account</Text>
        </Pressable>
        <Pressable style={styles.outlineBtn} onPress={() => router.push("/support")}>
          <Text style={styles.outlineText}>Help &amp; Support</Text>
        </Pressable>
        <Pressable
          style={styles.outlineBtn}
          onPress={async () => {
            await clearAccessToken();
            router.replace("/auth/login");
          }}
        >
          <Text style={styles.outlineText}>Sign Out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 10 },
  title: { color: COLORS.primary, fontSize: 18, fontWeight: "800" },
  btn: { backgroundColor: COLORS.accent, borderRadius: 12, padding: 13, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "700" },
  outlineBtn: { borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 12, padding: 13, alignItems: "center" },
  outlineText: { color: COLORS.primary, fontWeight: "700" },
});
