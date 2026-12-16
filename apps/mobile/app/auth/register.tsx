import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";
import { mobileApi, saveAccessToken } from "@/lib/api";

export default function MobileRegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const onRegister = async () => {
    setErr(null);
    try {
      const res = await mobileApi.register({ fullName, email, mobile, password });
      await saveAccessToken(res.accessToken);
      router.replace("/(tabs)");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Registration failed");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput style={styles.input} placeholder="Full Name" value={fullName} onChangeText={setFullName} />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="10-digit Mobile" value={mobile} onChangeText={setMobile} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      {err && <Text style={styles.err}>{err}</Text>}
      <Pressable style={styles.btn} onPress={onRegister}>
        <Text style={styles.btnText}>Sign Up</Text>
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
});
