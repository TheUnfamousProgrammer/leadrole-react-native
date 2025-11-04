import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { ResizeMode, Video } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Colors from "../../constants/Colors";

const { height: SCREEN_H, width: SCREEN_W } = Dimensions.get("window");

type Clip = {
  id: string;
  url: string;
  user: string;
  caption: string;
  location: string;
  likes: string;
  comments: string;
};

const CLIPS: Clip[] = [
  {
    id: "1",
    url: "https://customer-gjxf746dssxs437i.cloudflarestream.com/5e3edfb8545894be984e2f17e4afbd14/downloads/default.mp4",
    user: "@leadrole_user",
    caption: "Cinematic vlog • Tokyo Night",
    location: "Shinjuku, JP",
    likes: "1.2k",
    comments: "112",
  },
  {
    id: "2",
    url: "https://customer-gjxf746dssxs437i.cloudflarestream.com/908ce6d222b95dd1be2ea3b7fbac85ff/downloads/default.mp4",
    user: "@director_mode",
    caption: "Soft neon spill • Story beat",
    location: "Shibuya, JP",
    likes: "958",
    comments: "87",
  },
];

export default function DiscoverTab() {
  const insets = useSafeAreaInsets();
  const tabBarH = useBottomTabBarHeight();
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const heartAnimRefs = useRef<Record<string, { show: () => void }>>({});
  const videoRefs = useRef<Record<string, Video | null>>({});

  const keyExtractor = useCallback((item: Clip) => item.id, []);
  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: SCREEN_H,
      offset: SCREEN_H * index,
      index,
    }),
    []
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<ViewToken> }) => {
      if (!viewableItems.length) return;
      const first = viewableItems[0];
      const idx = first.index ?? 0;
      setCurrent(idx);
      Object.entries(videoRefs.current).forEach(([id, v]) => {
        if (!v) return;
        if (CLIPS[idx]?.id === id) v.playAsync().catch(() => {});
        else v.pauseAsync().catch(() => {});
      });
    }
  ).current;

  const viewabilityConfig = useMemo(
    () => ({ itemVisiblePercentThreshold: 80 }),
    []
  );

  const toggleLike = useCallback((id: string) => {
    setLikedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      heartAnimRefs.current[id]?.show();
      return next;
    });
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Clip; index: number }) => (
      <ClipCard
        clip={item}
        active={index === current}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onLike={() => toggleLike(item.id)}
        liked={!!likedIds[item.id]}
        provideRef={(id, api) => {
          heartAnimRefs.current[id] = api;
        }}
        attachVideoRef={(id, ref) => {
          videoRefs.current[id] = ref;
        }}
        safeTop={insets.top}
        safeBottom={insets.bottom}
        tabBarH={tabBarH}
      />
    ),
    [current, likedIds, muted, insets.top, insets.bottom, tabBarH, toggleLike]
  );

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <FlatList
        data={CLIPS}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_H}
        decelerationRate="fast"
        getItemLayout={getItemLayout}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        windowSize={3}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

function ClipCard({
  clip,
  active,
  muted,
  onToggleMute,
  onLike,
  liked,
  provideRef,
  attachVideoRef,
  safeTop,
  safeBottom,
  tabBarH,
}: {
  clip: Clip;
  active: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onLike: () => void;
  liked: boolean;
  provideRef: (id: string, api: { show: () => void }) => void;
  attachVideoRef: (id: string, ref: Video | null) => void;
  safeTop: number;
  safeBottom: number;
  tabBarH: number;
}) {
  const vref = useRef<Video | null>(null);
  const [ready, setReady] = useState(false);
  const [heartVisible, setHeartVisible] = useState(false);

  provideRef(clip.id, {
    show: () => {
      setHeartVisible(true);
      setTimeout(() => setHeartVisible(false), 600);
    },
  });

  const onReady = useCallback(() => {
    setReady(true);
    if (active) vref.current?.playAsync().catch(() => {});
  }, [active]);

  const onPressVideo = useCallback(() => {
    onToggleMute();
  }, [onToggleMute]);

  const onDoubleTap = useDoubleTap(onLike);

  const bottomSafePad = Math.max(12, safeBottom) + tabBarH + 10;
  const topSafePad = Math.max(8, safeTop);

  const neonChip = (text: string) => (
    <View style={styles.neonChip}>
      <Text style={styles.neonChipText}>{text}</Text>
    </View>
  );

  return (
    <View style={styles.page}>
      <Pressable
        style={styles.fill}
        onPress={onPressVideo}
        onLongPress={onDoubleTap}
        delayLongPress={150}
      >
        <Video
          ref={(r) => {
            vref.current = r;
            attachVideoRef(clip.id, r);
          }}
          source={{ uri: clip.url }}
          style={styles.video}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay={active}
          isLooping
          isMuted={muted}
          onLoad={onReady}
          positionMillis={0}
          progressUpdateIntervalMillis={100}
        />

        {!ready && (
          <View style={styles.loadingOverlay}>
            <Text style={styles.loadingText}>Loading reel…</Text>
          </View>
        )}

        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.45)", "rgba(0,0,0,0.7)"]}
          start={{ x: 0.5, y: 0.0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.bottomGrad, { paddingBottom: bottomSafePad }]}
        >
          <View style={styles.metaRow}>
            <View style={{ flexShrink: 1, paddingRight: 8 }}>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
                {neonChip(clip.user)}
                {neonChip(clip.location)}
              </View>
              <Text style={styles.caption} numberOfLines={2}>
                {clip.caption}
              </Text>
            </View>

            <View style={styles.rail}>
              <Pressable onPress={onLike} hitSlop={10} style={styles.railBtn}>
                <Text style={[styles.railIcon, liked && { color: "#ff6b81" }]}>
                  ❤
                </Text>
                <Text style={styles.railLabel}>{clip.likes}</Text>
              </Pressable>
              <View style={styles.railBtn}>
                <Text style={styles.railIcon}>💬</Text>
                <Text style={styles.railLabel}>{clip.comments}</Text>
              </View>
              <View style={styles.railBtn}>
                <Text style={styles.railIcon}>↗</Text>
                <Text style={styles.railLabel}>Share</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        <LinearGradient
          colors={["rgba(0,0,0,0.55)", "transparent"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.topGrad, { paddingTop: topSafePad }]}
        >
          <Text style={styles.headerTitle}>Discover</Text>
        </LinearGradient>

        {heartVisible && (
          <View pointerEvents="none" style={styles.heartOverlay}>
            <Text style={styles.heartBlast}>❤</Text>
          </View>
        )}

        <View style={[styles.muteBadgeWrap, { top: topSafePad + 8 }]}>
          <View
            style={[styles.muteBadge, muted ? styles.muteOn : styles.muteOff]}
          >
            <Text style={[styles.muteText, { color: muted ? "#111" : "#000" }]}>
              {muted ? "Muted" : "Sound On"}
            </Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

function useDoubleTap(onDouble: () => void) {
  const lastTap = useRef<number>(0);
  return useCallback(() => {
    const now = Date.now();
    if (now - lastTap.current < 250) onDouble();
    lastTap.current = now;
  }, [onDouble]);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000" },
  page: { width: SCREEN_W, height: SCREEN_H, backgroundColor: "#000" },
  fill: { flex: 1 },
  video: { width: SCREEN_W, height: SCREEN_H, backgroundColor: "#000" },

  bottomGrad: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  topGrad: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
  },
  caption: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Montserrat-SemiBold",
  },
  rail: { alignItems: "center", gap: 14 },
  railBtn: { alignItems: "center" },
  railIcon: { fontSize: 28, color: Colors.primary },
  railLabel: { fontSize: 12, color: "#eee", marginTop: 4 },

  neonChip: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  neonChipText: {
    color: "#111",
    fontSize: 12,
    fontFamily: "Montserrat-Bold",
  },

  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "Montserrat-Bold",
  },
  headerBadge: {
    position: "absolute",
    right: 16,
    top: 12,
    backgroundColor: "rgba(215,247,109,0.22)",
    borderColor: Colors.primary,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  headerBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Montserrat-SemiBold",
  },

  muteBadgeWrap: { position: "absolute", right: 16 },
  muteBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  muteOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  muteOff: { backgroundColor: "#fff", borderColor: "#fff" },
  muteText: { fontFamily: "Montserrat-Bold", fontSize: 11 },

  loadingOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: { color: "#fff", fontFamily: "Montserrat-Medium", fontSize: 13 },

  heartOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  heartBlast: {
    fontSize: 88,
    color: "#ff6b81",
    opacity: 0.9,
    transform: [{ scale: 1.0 }],
  },
});
