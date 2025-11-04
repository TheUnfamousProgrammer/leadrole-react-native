import { memo } from "react";
import { Image, Pressable, Text, View } from "react-native";

const NEON = "#D7F76D";

function statusLabel(status: string) {
  switch (status) {
    case "done":
      return "Picture Lock";
    case "failed":
      return "Failed";
    case "watermarking":
      return "Final Touches";
    case "lipsync_running":
    case "lipsync":
      return "ADR & Lip Sync";
    case "tts_generating":
      return "Recording VO";
    case "faceswap_running":
    case "faceswap":
      return "Face Swap";
    case "base_ready":
      return "Base Ready";
    case "generating_base_video":
    case "luma_generating":
    case "luma_polling":
      return "Shooting Base";
    case "queued":
      return "Queued";
    default:
      return status;
  }
}

export const JobCard = memo(function JobCard({
  id,
  status,
  thumb,
  onPress,
}: {
  id: string;
  status: string;
  thumb?: string | null;
  onPress?: () => void;
}) {
  const active = status !== "done" && status !== "failed";
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 14,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(215,247,109,0.2)",
        backgroundColor: "#1f1f1f",
      }}
    >
      {thumb ? (
        <Image
          source={{ uri: thumb }}
          style={{ width: "100%", height: 180, opacity: active ? 0.6 : 1 }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{ width: "100%", height: 180, backgroundColor: "#262626" }}
        />
      )}

      <View style={{ padding: 12, gap: 8 }}>
        <Text style={{ color: "white", fontWeight: "700" }}>
          Job #{id.slice(0, 6)}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: "rgba(215,247,109,0.12)",
              borderWidth: 1,
              borderColor: "rgba(215,247,109,0.45)",
            }}
          >
            <Text style={{ color: "white" }}>{statusLabel(status)}</Text>
          </View>
          {active ? (
            <View
              style={{
                marginLeft: 4,
                width: 14,
                height: 14,
                borderRadius: 7,
                borderWidth: 2,
                borderColor: NEON,
                borderTopColor: "transparent",
              }}
            />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
});
