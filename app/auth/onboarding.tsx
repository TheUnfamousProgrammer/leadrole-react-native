import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import Colors from "../../constants/Colors";

export default function Onboarding() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.topWrap}>
        <View style={styles.topFill}>
          <View style={styles.imageWrap}>
            <Image
              source={require("../../assets/images/logo_animated.gif")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </View>

        <Svg
          width="100%"
          height="80"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={styles.curveSvg}
        >
          <Path
            d="M0,0 C30,100 70,100 100,0 L100,100 L0,100 Z"
            fill="#D7F76D"
          />
        </Svg>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.copy}>
          Create your persona, set the scene, add narration, and watch the
          magic.
        </Text>

        <TouchableOpacity
          style={styles.cta}
          onPress={() => router.push("/auth/email")}
          activeOpacity={0.9}
        >
          <Text style={styles.ctaText}>Get Started</Text>
        </TouchableOpacity>

        <Text style={styles.terms}>
          By continuing you agree to the Terms and Conditions.
        </Text>
      </View>
    </View>
  );
}

const TOP_HEIGHT_RATIO = 0.7;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  topWrap: {
    height: `${TOP_HEIGHT_RATIO * 100}%`,
    width: "100%",
    backgroundColor: "#D7F76D",
    overflow: "hidden",
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    shadowColor: "#D7F76D",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.9,
    shadowRadius: 30,
    elevation: 18,
  },
  topFill: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    justifyContent: "flex-end",
    position: "relative",
  },

  brandWrap: {
    zIndex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    justifyContent: "flex-end",
  },
  brand: {
    fontFamily: "Montserrat-ExtraBold",
    fontSize: 40,
    color: "#000",
  },
  tagline: {
    marginTop: 8,
    marginBottom: 20,
    fontFamily: "Montserrat-SemiBold",
    fontSize: 16,
    color: "#000",
    opacity: 0.75,
  },
  curveSvg: {
    position: "absolute",
    bottom: -1,
    left: 0,
    right: 0,
  },
  imageWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  logo: {
    width: "80%",
    height: "80%",
    aspectRatio: 1,
  },
  bottom: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    justifyContent: "flex-end",
    paddingBottom: 28,
  },
  copy: {
    fontFamily: "Montserrat-Medium",
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 20,
  },
  cta: {
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
  },
  ctaText: {
    fontFamily: "Montserrat-Bold",
    fontSize: 16,
    color: "#000",
  },

  terms: {
    marginTop: 10,
    textAlign: "center",
    fontFamily: "Montserrat-Regular",

    fontSize: 12,
    color: Colors.textMuted,
  },
});
