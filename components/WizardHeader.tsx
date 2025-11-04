import Ionicons from "@expo/vector-icons/build/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const NEON = "#D7F76D";

export function WizardHeader({
  title,
  step,
  total,
}: {
  title: string;
  step: number;
  total: number;
}) {
  const prog = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(prog, {
      toValue: step / total,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [step, total, prog]);

  const width = prog.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 6,
        paddingBottom: 10,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Pressable
        onPress={() => {
          router.back();
        }}
        style={{ padding: 8 }}
        accessibilityLabel="Go Back"
      >
        <Ionicons name="chevron-back-outline" size={30} color="#aaa" />
      </Pressable>
      <View style={styles.wrap}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.bar}>
          <Animated.View style={[styles.fill, { width }]} />
        </View>
        <Text style={styles.step}>{`Step ${step} of ${total}`}</Text>
      </View>
      <View
        style={{
          padding: 4,
          backgroundColor: NEON,
          borderRadius: 6,
          marginRight: 5,
        }}
      >
        <Image
          source={require("../assets/images/icon.png")}
          width={100}
          height={100}
          style={{ width: 25, height: 25 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingTop: 10,
    flex: 1,
    paddingBottom: 6,
    marginRight: 10,
    backgroundColor: "#0E0E0E",
  },
  title: { color: "white", fontSize: 20, fontWeight: "800" },
  bar: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "#222",
    overflow: "hidden",
    marginTop: 10,
  },
  fill: { height: "100%", backgroundColor: NEON },
  step: { marginTop: 8, color: "#bdbdbd", fontSize: 12, fontWeight: "600" },
});
