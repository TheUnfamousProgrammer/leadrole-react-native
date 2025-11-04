import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
import { WizardHeader } from "../../components/WizardHeader";
import { WizardData } from "../../lib/wizard";

const NEON = "#D7F76D";

export default function NarrationStep() {
  const router = useRouter();
  const params = useLocalSearchParams<{ state?: string }>();
  const [data, setData] = useState<WizardData | null>(null);
  const [words, setWords] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (params.state) {
      const parsed: WizardData = JSON.parse(params.state);
      setData(parsed);
    }
  }, [params.state]);

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 350,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [fade]);

  if (!data) return null;

  const dur = data.options.video.duration === "9s" ? 9 : 5;
  const text = data.options.narration?.text ?? "";
  const wcnt = text.trim().length ? text.trim().split(/\s+/).length : 0;
  const rate = wcnt ? +(wcnt / dur).toFixed(2) : 0;

  if (wcnt !== words) setWords(wcnt);

  const canNext = true;

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={{ flex: 1, backgroundColor: "#0E0E0E", marginVertical: 40 }}
    >
      <WizardHeader title="Narration" step={2} total={4} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Animated.View style={{ opacity: fade }}>
          <Text style={styles.h}>Text To Speech</Text>
          <TextInput
            placeholder="Excited to build something today at Fleek"
            placeholderTextColor="#8b8b8b"
            style={[styles.input, { height: 140, textAlignVertical: "top" }]}
            multiline
            value={text}
            onChangeText={(v) =>
              setData((d) =>
                d
                  ? {
                      ...d,
                      options: {
                        ...d.options,
                        narration: { ...d.options.narration, text: v },
                      },
                    }
                  : d
              )
            }
          />

          <View style={styles.row}>
            <View style={styles.info}>
              <Text style={styles.infoH}>Words</Text>
              <Text style={styles.infoV}>{words}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.infoH}>Duration</Text>
              <Text style={styles.infoV}>{dur}s</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.infoH}>Rate</Text>
              <Text style={styles.infoV}>{rate}/s</Text>
            </View>
          </View>

          <Text style={styles.sub}>
            Keep it short and natural for {dur}s. You can also leave this blank
            to skip VO.
          </Text>

          <View style={styles.cta}>
            <Text
              onPress={() =>
                router.push({
                  pathname: "/(wizard)/review",
                  params: { state: JSON.stringify(data) },
                })
              }
              style={styles.ctaTxt}
            >
              Next · Review
            </Text>
          </View>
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
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 12,
    backgroundColor: "#1E1E1E",
    borderWidth: 1,
    borderColor: "#2d2d2d",
    color: "white",
    fontSize: 15,
  },
  row: { flexDirection: "row", gap: 12, marginTop: 12 },
  info: {
    flex: 1,
    backgroundColor: "#171717",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  infoH: { color: "#9f9f9f", fontWeight: "700", fontSize: 11 },
  infoV: { color: "white", fontWeight: "800", marginTop: 2 },
  sub: { color: "#bdbdbd", marginTop: 12, fontSize: 12 },
  cta: {
    marginTop: 20,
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
