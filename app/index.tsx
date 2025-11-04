import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, Text, View } from "react-native";
import { storage } from "../lib/storage";

const NEON = "#D7F76D";

export default function Index() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.get("lr_user");
        if (!raw) {
          router.replace("/auth/onboarding");
          return;
        }
        const user = JSON.parse(raw || "{}");
        if (user?.id) {
          router.replace("/(tabs)");
        } else {
          router.replace("/auth/onboarding");
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [router]);

  if (checking) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator color={NEON} />
          <Text style={{ marginTop: 10, color: "white" }}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}
