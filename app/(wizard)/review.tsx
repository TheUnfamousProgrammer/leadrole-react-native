import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WizardHeader } from "../../components/WizardHeader";
import { createJob, currentUserId } from "../../lib/createJob";
import { WizardData } from "../../lib/wizard";

const NEON = "#D7F76D";

export default function ReviewStep() {
  const router = useRouter();
  const params = useLocalSearchParams<{ state?: string }>();
  const [data, setData] = useState<WizardData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const slide = useRef(new Animated.Value(16)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (params.state) {
      const parsed: WizardData = JSON.parse(params.state);
      setData(parsed);
    }
  }, [params.state]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: 0,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, slide]);

  const card = useMemo(() => {
    if (!data) return null;
    const {
      sceneType,
      cameraStyle,
      location,
      mood,
      lighting,
      outfit,
      video,
      narration,
    } = data.options;

    const scripted =
      `A ${sceneType} style ${
        video.aspect_ratio === "9:16" ? "portrait" : "landscape"
      } scene. ` +
      `Camera: ${cameraStyle}. Subject in ${outfit}. Mood: ${mood}. Lighting: ${lighting}. ` +
      `Location: ${location}. ${
        data.originalPrompt ? "Creative note: " + data.originalPrompt : ""
      } ` +
      `${narration?.text ? `Narration provided.` : "No narration."}`;

    return { scripted, video };
  }, [data]);

  if (!data || !card) return null;

  async function onCreate() {
    if (!data) {
      return;
    }

    try {
      setSubmitting(true);
      const userId = await currentUserId();
      if (!userId) throw new Error("no_user");

      const payload = {
        userId,
        prompt: data.originalPrompt || "",
        options: {
          ...data.options,
          video: data.options.video,
          narration: data.options.narration?.text?.trim()
            ? data.options.narration
            : undefined,
        },
        resumeFrom: "auto" as const,
      };

      const res = await createJob(payload);
      router.replace({
        pathname: "/(wizard)/creating",
        params: { jobId: res.jobId },
      });
    } catch (e) {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0E0E0E" }}>
      <WizardHeader title="Review & Create" step={3} total={4} />
      <Animated.View
        style={[
          styles.cardWrap,
          { opacity: fade, transform: [{ translateY: slide }] },
        ]}
      >
        <View style={styles.card}>
          <Text style={styles.h}>Scene Summary</Text>
          <Text style={styles.body}>{card.scripted}</Text>

          <View style={styles.metaRow}>
            <Meta label="Aspect" value={data.options.video.aspect_ratio} />
            <Meta label="Duration" value={data.options.video.duration} />
            <Meta label="Resolution" value={data.options.video.resolution} />
          </View>

          <View style={styles.line} />

          <Text style={styles.h}>Narration</Text>
          <Text style={styles.body}>
            {data.options.narration?.text?.trim()
              ? data.options.narration?.text
              : "None"}
          </Text>

          <View style={styles.cta}>
            {submitting ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.ctaTxt} onPress={onCreate}>
                Create Production
              </Text>
            )}
          </View>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.meta}>
      <Text style={styles.metaH}>{label}</Text>
      <Text style={styles.metaV}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrap: { padding: 20 },
  card: {
    backgroundColor: "#151515",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  h: { color: "#cfcfcf", fontSize: 13, fontWeight: "700" },
  body: { color: "white", marginTop: 6, lineHeight: 20 },
  metaRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  meta: {
    flex: 1,
    backgroundColor: "#0f0f0f",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  metaH: { color: "#9f9f9f", fontWeight: "700", fontSize: 11 },
  metaV: { color: "white", fontWeight: "800", marginTop: 2 },
  line: {
    height: 1,
    backgroundColor: "#222",
    marginVertical: 14,
  },
  cta: {
    marginTop: 10,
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
