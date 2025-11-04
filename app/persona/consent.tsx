import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../../constants/Colors";
import { createPersona } from "../../lib/personas";
import { useAuth } from "../../store/auth";
import { usePersona } from "../../store/persona";

export default function Consent() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const p = usePersona();
  const [checked, setChecked] = useState(p.consent);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user?.id || !p.selfieUrl || !checked) return;
    setSubmitting(true);
    try {
      await createPersona({
        userId: user.id,
        displayName: p.displayName,
        gender: p.gender,
        ageRange: p.ageRange,
        ethnicity: p.ethnicity,
        hair: p.hair,
        style: p.style,
        faceKitURL: p.selfieUrl,
        consent: true,
      });
      usePersona.getState().setField("consent", true);
      usePersona.getState().reset();
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.error || "Failed to save persona"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const disabled = !checked || submitting || !p.selfieUrl;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.headerCard}>
            <Text style={styles.kicker}>Consent</Text>
            <Text style={styles.title}>Likeness & Usage</Text>
            <Text style={styles.sub}>
              I confirm I own the rights to my image and allow LeadRole to
              generate media starring my likeness for the purpose of creating AI
              videos. No helmets, masks, or heavy occlusions are allowed for
              best results.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setChecked(!checked)}
            activeOpacity={0.9}
            style={[styles.toggle, checked && styles.toggleOn]}
          >
            <Text style={[styles.toggleText, checked && styles.toggleTextOn]}>
              {checked ? "I Consent" : "Tap To Consent"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            disabled={disabled}
            onPress={submit}
            activeOpacity={0.9}
            style={[styles.cta, disabled && { opacity: 0.5 }]}
          >
            {submitting ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.ctaText}>Save Persona</Text>
            )}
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
    lineHeight: 20,
  },
  toggle: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#1d1d1d",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  toggleOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  toggleText: { color: Colors.textMuted, fontFamily: "Montserrat-SemiBold" },
  toggleTextOn: { color: "#000" },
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
