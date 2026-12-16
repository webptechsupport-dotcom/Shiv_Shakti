import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "@shiv-shakti/config";

export default function MobilePassengerCheckoutScreen() {
  const router = useRouter();
  const { holdId = "" } = useLocalSearchParams<{ holdId?: string }>();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Passenger Information</Text>
      <Text style={styles.sub}>Hold Reference: {holdId}</Text>
      <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Mobile Number" value={mobile} onChangeText={setMobile} />
      <TextInput style={styles.input} placeholder="Email Address" value={email} onChangeText={setEmail} />
      <Pressable
        style={styles.btn}
        onPress={() => router.push({ pathname: "/payment", params: { holdId } })}
      >
        <Text style={styles.btnText}>Proceed to Payment</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  sub: { fontSize: 12, color: COLORS.muted },
  input: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 12, padding: 12 },
  btn: { backgroundColor: COLORS.accent, borderRadius: 12, padding: 14, alignItems: "center", marginTop: 8 },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
});
