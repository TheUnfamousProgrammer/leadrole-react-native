import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const NEON = "#D7F76D";

export default function CreatingStep() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();

  useEffect(() => {
    if (jobId) {
      const t = setTimeout(() => {
        router.replace(`/job/${jobId}`);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [jobId, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0E0E0E" }}>
      <View style={styles.center}>
        <ActivityIndicator color={NEON} />
        <Text style={styles.h}>Booking your studio…</Text>
        <Text style={styles.sub}>Redirecting to Production Monitor</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  h: { marginTop: 12, color: "white", fontSize: 14, fontWeight: "800" },
  sub: { marginTop: 6, color: "#bdbdbd", fontSize: 12 },
});
