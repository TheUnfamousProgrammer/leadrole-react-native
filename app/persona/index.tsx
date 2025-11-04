import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../../constants/Colors";
import { usePersona } from "../../store/persona";

const genders: Array<"male" | "female" | "other"> = ["male", "female", "other"];

export default function PersonaDetails() {
  const router = useRouter();
  const p = usePersona();
  const [displayName, setDisplayName] = useState(p.displayName ?? "");
  const [gender, setGender] = useState<"male" | "female" | "other">(
    p.gender ?? "male"
  );
  const [ageRange, setAgeRange] = useState(p.ageRange ?? "");
  const [ethnicity, setEthnicity] = useState(p.ethnicity ?? "");
  const [hair, setHair] = useState(p.hair ?? "");
  const [style, setStyle] = useState(p.style ?? "");

  const next = () => {
    usePersona
      .getState()
      .setField("displayName", displayName.trim() || undefined);
    usePersona.getState().setField("gender", gender);
    usePersona.getState().setField("ageRange", ageRange.trim() || undefined);
    usePersona.getState().setField("ethnicity", ethnicity.trim() || undefined);
    usePersona.getState().setField("hair", hair.trim() || undefined);
    usePersona.getState().setField("style", style.trim() || undefined);
    router.push("/persona/facekit");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerCard}>
            <Text style={styles.kicker}>LeadRole</Text>
            <Text style={styles.title}>Persona</Text>
            <Text style={styles.sub}>
              You are the Lead. Set your on-screen identity.
            </Text>
          </View>

          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Display Name (Optional)"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.label}>Gender</Text>
          <View style={styles.chips}>
            {genders.map((g) => {
              const on = gender === g;
              const label =
                g === "male" ? "Male" : g === "female" ? "Female" : "Other";
              return (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGender(g)}
                  activeOpacity={0.9}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ height: 20 }} />
          <TextInput
            style={styles.input}
            value={ageRange}
            onChangeText={setAgeRange}
            placeholder="Age Range (e.g., 25-34)"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={ethnicity}
            onChangeText={setEthnicity}
            placeholder="Ethnicity"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={hair}
            onChangeText={setHair}
            placeholder="Hair (e.g., Short Wavy Black)"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={style}
            onChangeText={setStyle}
            placeholder="Style and Build (e.g., Casual, Athletic)"
            placeholderTextColor={Colors.textMuted}
          />

          <TouchableOpacity
            onPress={next}
            activeOpacity={0.9}
            style={styles.cta}
          >
            <Text style={styles.ctaText}>Next · FaceKit</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 28 },
  headerCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: Colors.primary + "22",
    borderWidth: 1,
    borderColor: Colors.primary + "55",
    marginBottom: 14,
  },
  kicker: {
    color: Colors.primary,
    fontFamily: "Montserrat-Bold",
    fontSize: 12,
    marginBottom: 6,
  },
  title: {
    color: Colors.text,
    fontFamily: "Montserrat-ExtraBold",
    fontSize: 24,
  },
  sub: {
    color: Colors.textMuted,
    fontFamily: "Montserrat-Regular",
    fontSize: 13,
    marginTop: 6,
  },
  label: {
    color: Colors.text,
    fontFamily: "Montserrat-SemiBold",
    marginTop: 8,
    marginBottom: 6,
  },
  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "#222",
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
    fontFamily: "Montserrat-Regular",
    marginBottom: 10,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#222",
  },
  chipOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: Colors.text, fontFamily: "Montserrat-Medium" },
  chipTextOn: { color: "#000", fontFamily: "Montserrat-SemiBold" },
  cta: {
    marginTop: 16,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { color: "#000", fontFamily: "Montserrat-Bold", fontSize: 16 },
});
