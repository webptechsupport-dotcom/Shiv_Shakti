import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";
import { mobileApi, saveAccessToken } from "@/lib/api";

export default function MobileLoginScreen() {
  const router = useRouter();
  const [emailOrMobile, setEmailOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const onLogin = async () => {
    setErr(null);
    try {
      const res = await mobileApi.login({ emailOrMobile, password });
      await saveAccessToken(res.accessToken);
      router.replace("/(tabs)");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Login failed");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In</Text>
      <TextInput
        style={styles.input}
        placeholder="Email or Mobile"
        value={emailOrMobile}
        onChangeText={setEmailOrMobile}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {err && <Text style={styles.err}>{err}</Text>}
      <Pressable style={styles.btn} onPress={onLogin}>
        <Text style={styles.btnText}>Login</Text>
      </Pressable>
      <Pressable onPress={() => router.push("/auth/register")}>
        <Text style={styles.link}>Create new account</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.primary },
  input: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 12, padding: 12 },
  err: { color: COLORS.error, fontSize: 12 },
  btn: { backgroundColor: COLORS.accent, borderRadius: 12, padding: 14, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
  link: { color: COLORS.secondary, textAlign: "center", fontWeight: "700", marginTop: 8 },
});
