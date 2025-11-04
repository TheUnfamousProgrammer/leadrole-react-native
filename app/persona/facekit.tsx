import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { uploadToCloudinaryUnsigned } from "../../lib/upload";
import { useAuth } from "../../store/auth";
import { usePersona } from "../../store/persona";

const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME as string;
const UPLOAD_PRESET = process.env
  .EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET as string;

export default function FaceKit() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const persona = usePersona();
  const [uri, setUri] = useState(persona.selfieUri);
  const [uploading, setUploading] = useState(false);

  const pick = async (source: "camera" | "library") => {
    const fn =
      source === "camera"
        ? ImagePicker.launchCameraAsync
        : ImagePicker.launchImageLibraryAsync;

    const res = await fn({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (res.canceled) return;
    const u = res.assets[0]?.uri;
    if (!u) return;
    setUri(u);
    usePersona.getState().setSelfie(u);
  };

  const next = async () => {
    if (!uri) {
      Alert.alert("Missing image", "Please select a headshot first.");
      return;
    }

    setUploading(true);
    try {
      const uploadRes = await uploadToCloudinaryUnsigned(
        uri,
        CLOUD_NAME,
        UPLOAD_PRESET
      );
      usePersona.getState().setSelfieUrl(uploadRes.secure_url);

      await createPersona({
        userId: user?.id,
        displayName: persona.displayName,
        gender: persona.gender,
        ageRange: persona.ageRange,
        ethnicity: persona.ethnicity,
        hair: persona.hair,
        style: persona.style,
        faceKitURL: uploadRes.secure_url,
      });

      router.push("/persona/consent");
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.headerCard}>
            <Text style={styles.kicker}>FaceKit</Text>
            <Text style={styles.title}>Headshots</Text>
            <Text style={styles.sub}>
              Front-Facing • Neutral Expression • No Masks • Good Light
            </Text>
          </View>

          <View style={styles.preview}>
            {uri ? (
              <Image source={{ uri }} style={styles.img} />
            ) : (
              <View style={styles.placeholder}>
                <Text style={styles.phTxt}>No Image</Text>
              </View>
            )}
          </View>

          <View style={styles.row}>
            <TouchableOpacity
              style={styles.btnGhost}
              onPress={() => pick("library")}
            >
              <Text style={styles.btnGhostText}>Pick From Library</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnGhost}
              onPress={() => pick("camera")}
            >
              <Text style={styles.btnGhostText}>Use Camera</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            disabled={!uri || uploading}
            onPress={next}
            style={[styles.cta, (!uri || uploading) && { opacity: 0.5 }]}
          >
            {uploading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.ctaText}>Next · Consent</Text>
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
  kicker: { color: Colors.primary, fontSize: 12, marginBottom: 6 },
  title: { color: Colors.text, fontSize: 24, fontWeight: "700" },
  sub: { color: Colors.textMuted, fontSize: 13, marginTop: 6 },
  preview: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#151515",
    height: 340,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  img: { width: "100%", height: "100%" },
  placeholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  phTxt: { color: Colors.textMuted },
  row: { flexDirection: "row", gap: 10, marginBottom: 8 },
  btnGhost: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  btnGhostText: { color: Colors.primary },
  cta: {
    marginTop: 12,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { color: "#000", fontWeight: "700", fontSize: 16 },
});
