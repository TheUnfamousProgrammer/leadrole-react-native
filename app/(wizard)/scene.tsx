import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Chip } from "../../components/Chip";
import { WizardHeader } from "../../components/WizardHeader";
import { emptyWizard, prettyCap } from "../../lib/wizard";

const NEON = "#D7F76D";

const SCENES = [
  "Vlog",
  "Cinematic",
  "Interview",
  "Story",
  "MusicVideo",
  "ProductAd",
] as const;
const CAMS = ["SelfieVlog", "Handheld", "Tripod", "SlowPan", "Drone"] as const;
const ASPECTS = ["9:16", "16:9"] as const;
const DURATIONS = ["5s", "9s"] as const;
const RES = ["720p"] as const;

export default function SceneStep() {
  const router = useRouter();
  const [data, setData] = useState(() => emptyWizard);
  const pulse = useRef(new Animated.Value(0)).current;

  useMemo(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [pulse]);

  const canNext =
    data.options.location.trim().length > 0 &&
    data.options.mood.trim().length > 0 &&
    data.options.lighting.trim().length > 0 &&
    data.options.outfit.trim().length > 0;

  const glow = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] });

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={{ flex: 1, backgroundColor: "#0E0E0E", marginVertical: 40 }}
    >
      <WizardHeader title="Scene Setup" step={1} total={4} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Text style={styles.h}>Vibe</Text>
        <View style={styles.wrapRow}>
          {SCENES.map((s) => (
            <Chip
              key={s}
              label={prettyCap(s)}
              selected={data.options.sceneType === s}
              onPress={() =>
                setData((d) => ({
                  ...d,
                  options: { ...d.options, sceneType: s },
                }))
              }
            />
          ))}
        </View>

        <Text style={styles.h}>Camera</Text>
        <View style={styles.wrapRow}>
          {CAMS.map((s) => (
            <Chip
              key={s}
              label={prettyCap(s)}
              selected={data.options.cameraStyle === s}
              onPress={() =>
                setData((d) => ({
                  ...d,
                  options: { ...d.options, cameraStyle: s },
                }))
              }
            />
          ))}
        </View>

        <Text style={styles.h}>Location</Text>
        <TextInput
          placeholder="Shinjuku neon street"
          placeholderTextColor="#8b8b8b"
          style={styles.input}
          value={data.options.location}
          onChangeText={(v) =>
            setData((d) => ({ ...d, options: { ...d.options, location: v } }))
          }
        />

        <Text style={styles.h}>Mood</Text>
        <TextInput
          placeholder="Energetic / Calm / Moody"
          placeholderTextColor="#8b8b8b"
          style={styles.input}
          value={data.options.mood}
          onChangeText={(v) =>
            setData((d) => ({ ...d, options: { ...d.options, mood: v } }))
          }
        />

        <Text style={styles.h}>Lighting</Text>
        <TextInput
          placeholder="Neon city / Golden hour"
          placeholderTextColor="#8b8b8b"
          style={styles.input}
          value={data.options.lighting}
          onChangeText={(v) =>
            setData((d) => ({ ...d, options: { ...d.options, lighting: v } }))
          }
        />

        <Text style={styles.h}>Wardrobe</Text>
        <TextInput
          placeholder="Casual black tee"
          placeholderTextColor="#8b8b8b"
          style={styles.input}
          value={data.options.outfit}
          onChangeText={(v) =>
            setData((d) => ({ ...d, options: { ...d.options, outfit: v } }))
          }
        />

        <Text style={styles.h}>Video Spec</Text>
        <View style={[styles.wrapRow, { marginBottom: 6 }]}>
          {ASPECTS.map((a) => (
            <Chip
              key={a}
              label={a}
              selected={data.options.video.aspect_ratio === a}
              onPress={() =>
                setData((d) => ({
                  ...d,
                  options: {
                    ...d.options,
                    video: { ...d.options.video, aspect_ratio: a },
                  },
                }))
              }
            />
          ))}
        </View>
        <View style={[styles.wrapRow, { marginBottom: 6 }]}>
          {DURATIONS.map((a) => (
            <Chip
              key={a}
              label={a}
              selected={data.options.video.duration === a}
              onPress={() =>
                setData((d) => ({
                  ...d,
                  options: {
                    ...d.options,
                    video: { ...d.options.video, duration: a },
                  },
                }))
              }
            />
          ))}
        </View>
        <View style={styles.wrapRow}>
          {RES.map((a) => (
            <Chip
              key={a}
              label={a}
              selected={data.options.video.resolution === a}
              onPress={() =>
                setData((d) => ({
                  ...d,
                  options: {
                    ...d.options,
                    video: { ...d.options.video, resolution: a },
                  },
                }))
              }
            />
          ))}
        </View>

        <Text style={styles.h}>Creative Prompt</Text>
        <TextInput
          placeholder="Make it feel like a night vlog in Tokyo"
          placeholderTextColor="#8b8b8b"
          style={[styles.input, { height: 108, textAlignVertical: "top" }]}
          multiline
          value={data.originalPrompt}
          onChangeText={(v) => setData((d) => ({ ...d, originalPrompt: v }))}
        />

        <Animated.View style={[styles.cta, { opacity: glow }]}>
          <Text
            onPress={() => {
              if (!canNext) return;
              router.push({
                pathname: "/(wizard)/narration",
                params: { state: JSON.stringify(data) },
              });
            }}
            style={[styles.ctaTxt, !canNext && { opacity: 0.5 }]}
          >
            Next · Narration
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 26, paddingTop: 10 },
  h: {
    color: "#cfcfcf",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  wrapRow: { flexDirection: "row", flexWrap: "wrap" },
  input: {
    height: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "#1E1E1E",
    borderWidth: 1,
    borderColor: "#2d2d2d",
    color: "white",
    fontSize: 15,
  },
  cta: {
    marginTop: 18,
    height: 54,
    borderRadius: 16,
    backgroundColor: NEON,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaTxt: {
    color: "#000",
    fontWeight: "900",
    fontSize: 16,
    letterSpacing: 0.2,
  },
});
