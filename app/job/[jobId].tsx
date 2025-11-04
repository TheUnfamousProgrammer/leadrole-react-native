import { AVPlaybackStatusSuccess, ResizeMode, Video } from "expo-av";
import * as FileSystem from "expo-file-system";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const BG = "#0E0E0E";
const CARD = "#151515";
const BORDER = "#2a2a2a";
const NEON = "#D7F76D";
const POLL_MS = 4000;

type JobDetail = {
  id: string;
  status:
    | "queued"
    | "generating_base_video"
    | "luma_generating"
    | "luma_polling"
    | "base_ready"
    | "faceswap_running"
    | "faceswap"
    | "faceswap_done"
    | "tts_generating"
    | "tts_done"
    | "lipsync_running"
    | "lipsync"
    | "lipsync_done"
    | "watermarking"
    | "done"
    | "failed";
  error?: string | null;
  assets?: {
    progress_video_url?: string | null;
    progress_thumb_url?: string | null;
    image?: string | null;
    final_url?: string | null;
    lipsync_url?: string | null;
    faceswap_url?: string | null;
  } | null;
  vendor_refs?: Record<string, any>;
  created_at?: number;
  updated_at?: number;
};

function buildJobUrl(jobId: string) {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL || "";
  return `${base.replace(/\/$/, "")}/jobs/${encodeURIComponent(jobId)}`;
}

async function fetchJob(
  jobId: string,
  signal?: AbortSignal
): Promise<JobDetail> {
  const res = await fetch(buildJobUrl(jobId), { signal });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `fetch_${res.status}`);
  }
  return res.json();
}

function statusLabel(s: JobDetail["status"]) {
  switch (s) {
    case "queued":
    case "generating_base_video":
    case "luma_generating":
    case "luma_polling":
      return "Shooting Base";
    case "base_ready":
      return "Base Ready";
    case "faceswap_running":
    case "faceswap":
      return "Casting & Face Swap";
    case "faceswap_done":
      return "Face Swap Done";
    case "tts_generating":
      return "Recording VO";
    case "tts_done":
      return "VO Ready";
    case "lipsync_running":
    case "lipsync":
      return "ADR & Lip Sync";
    case "lipsync_done":
      return "ADR Done";
    case "watermarking":
      return "Final Touches";
    case "done":
      return "Picture Lock";
    case "failed":
      return "Production Halted";
    default:
      return s;
  }
}

function directorCopy(s: JobDetail["status"], err?: string | null) {
  switch (s) {
    case "queued":
      return "Slate is up. Your scene is queued - lights, camera, vibes.";
    case "generating_base_video":
    case "luma_generating":
    case "luma_polling":
      return "Shooting the master shot with our virtual crew. Dailies will appear as the scene forms.";
    case "base_ready":
      return "Base reel in the can. Moving your star to the front with face casting.";
    case "faceswap_running":
    case "faceswap":
      return "Casting underway - applying your headshots to the hero in frame.";
    case "faceswap_done":
      return "Casting locked. If narration is set, heading to voiceover.";
    case "tts_generating":
      return "VO session in progress - tone, pace, presence.";
    case "tts_done":
      return "VO approved. ADR next to sync performance.";
    case "lipsync_running":
    case "lipsync":
      return "ADR pass running - aligning lips and micro-expressions.";
    case "lipsync_done":
      return "ADR approved. Final watermark and export incoming.";
    case "watermarking":
      return "Final polish and fast-start export.";
    case "done":
      return "Picture lock. Your reel is ready to screen and share.";
    case "failed":
      return `Production halted. ${err || "Unexpected issue occurred."}`;
    default:
      return "Processing your reel…";
  }
}

function pctFor(status: JobDetail["status"]) {
  const order: JobDetail["status"][] = [
    "queued",
    "generating_base_video",
    "luma_generating",
    "luma_polling",
    "base_ready",
    "faceswap_running",
    "faceswap",
    "faceswap_done",
    "tts_generating",
    "tts_done",
    "lipsync_running",
    "lipsync",
    "lipsync_done",
    "watermarking",
    "done",
    "failed",
  ];
  const idx = order.indexOf(status);
  if (idx < 0) return 0;
  const capped = Math.min(idx, order.indexOf("done"));
  const pct = capped / order.indexOf("done");
  return Math.max(0, Math.min(1, pct));
}

function jobPlayable(job: JobDetail) {
  const a = job.assets || {};
  return a.final_url || a.lipsync_url || a.faceswap_url || null;
}

function jobProgressVideo(job: JobDetail) {
  const a = job.assets || {};
  return a.progress_video_url || null;
}

function jobPoster(job: JobDetail) {
  const a = job.assets || {};
  return a.progress_thumb_url || a.image || null;
}

export default function ProductionMonitor() {
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const router = useRouter();

  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadProg, setDownloadProg] = useState(0);
  const [downloadPath, setDownloadPath] = useState<string | null>(null);

  const videoRef = useRef<Video>(null);
  const blurAnim = useRef(new Animated.Value(1)).current;
  const headerPulse = useRef(new Animated.Value(0)).current;

  const finalizedOnceRef = useRef(false);
  const lastSourceKeyRef = useRef<string | null>(null);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(headerPulse, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.timing(headerPulse, {
          toValue: 0,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [headerPulse]);

  useEffect(() => {
    if (!jobId) return;
    let mounted = true;
    let timer: NodeJS.Timeout | null = null;
    const ctrl = new AbortController();

    async function tick() {
      try {
        const j = await fetchJob(jobId!, ctrl.signal);
        if (!mounted) return;
        setJob(j);
        setLoading(false);
      } catch {
      } finally {
        if (mounted) timer = setTimeout(tick, POLL_MS);
      }
    }
    tick();

    return () => {
      mounted = false;
      ctrl.abort();
      if (timer) clearTimeout(timer);
    };
  }, [jobId]);

  useEffect(() => {
    if (!job) return;
    const pct = pctFor(job.status);
    const target = job.status === "done" ? 0 : 1 - pct;
    Animated.timing(blurAnim, {
      toValue: target,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(async () => {
      if (
        job.status === "done" &&
        !finalizedOnceRef.current &&
        videoRef.current
      ) {
        try {
          finalizedOnceRef.current = true;
          await videoRef.current.setStatusAsync({
            positionMillis: 0,
            shouldPlay: false,
            isMuted: false,
            isLooping: false,
          });
        } catch {}
      }
    });
  }, [job, blurAnim]);

  const headerBadgeOpacity = headerPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.8],
  });

  const playableUrl = useMemo(() => (job ? jobPlayable(job) : null), [job]);
  const progressUrl = useMemo(
    () => (job ? jobProgressVideo(job) : null),
    [job]
  );
  const posterUrl = useMemo(() => (job ? jobPoster(job) : null), [job]);

  const isDone = job?.status === "done";
  const videoSource = useMemo(() => {
    if (!job) return null;
    return isDone
      ? playableUrl || progressUrl
      : progressUrl || playableUrl || null;
  }, [job, isDone, playableUrl, progressUrl]);

  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!videoRef.current) return;
      const srcKey = `${isDone ? "final" : "progress"}:${
        videoSource || "none"
      }`;
      if (lastSourceKeyRef.current === srcKey) return;
      lastSourceKeyRef.current = srcKey;

      if (!videoSource) return;

      try {
        await videoRef.current.loadAsync({ uri: videoSource }, {}, true);
        const status =
          (await videoRef.current.getStatusAsync()) as AVPlaybackStatusSuccess;

        if (!status.isLoaded) return;
        if (!isDone) {
          await videoRef.current.setStatusAsync({
            isMuted: true,
            isLooping: true,
            shouldPlay: true,
          });
        } else {
          await videoRef.current.setStatusAsync({
            isMuted: false,
            isLooping: false,
            shouldPlay: false,
            positionMillis: 0,
          });
        }
      } catch {
        if (canceled) return;
      }
    })();
    return () => {
      canceled = true;
    };
  }, [videoSource, isDone]);

  const onPlayPressed = useCallback(async () => {
    if (!videoRef.current) return;
    const st =
      (await videoRef.current.getStatusAsync()) as AVPlaybackStatusSuccess;
    if (!st.isLoaded) return;
    if (st.isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  }, []);

  const onDownload = useCallback(async () => {
    if (!playableUrl || downloading) return;
    setDownloading(true);
    setDownloadProg(0);
    try {
      const cacheDir = (FileSystem as any).cacheDirectory || "";
      const dest = `${cacheDir}leadrole-${job?.id || "video"}.mp4`;
      const dl = FileSystem.createDownloadResumable(
        playableUrl,
        dest,
        {},
        (p) => {
          if (p.totalBytesExpectedToWrite) {
            setDownloadProg(p.totalBytesWritten / p.totalBytesExpectedToWrite);
          }
        }
      );
      const res = await dl.downloadAsync();
      if (res?.uri) setDownloadPath(res.uri);
    } catch {
    } finally {
      setDownloading(false);
    }
  }, [playableUrl, downloading, job?.id]);

  if (loading || !job) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
        <View style={styles.center}>
          <ActivityIndicator color={NEON} />
          <Text style={styles.centerH}>Loading production status…</Text>
          <Text style={styles.centerSub}>
            Fetching the latest from the studio
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusTxt = statusLabel(job.status);
  const copy = directorCopy(job.status, job.error);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} style={{ padding: 6 }}>
            <Text style={{ color: "#bdbdbd", fontWeight: "700" }}>Back</Text>
          </Pressable>
          <Text style={styles.title}>Production Monitor</Text>
          <Animated.View
            style={[
              styles.badge,
              {
                opacity: headerBadgeOpacity,
                borderColor: "rgba(215,247,109,0.45)",
                backgroundColor: "rgba(215,247,109,0.12)",
              },
            ]}
          >
            <Text style={styles.badgeTxt}>{statusTxt}</Text>
          </Animated.View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionH}>Director’s Log</Text>
          <Text style={styles.body}>{copy}</Text>
        </View>

        {(videoSource || posterUrl) && (
          <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
            <View style={styles.playerWrap}>
              {videoSource ? (
                <Video
                  ref={videoRef}
                  style={styles.video}
                  resizeMode={ResizeMode.CONTAIN}
                  useNativeControls={false}
                />
              ) : posterUrl ? (
                <Image
                  source={{ uri: posterUrl }}
                  resizeMode="cover"
                  style={styles.poster}
                />
              ) : null}

              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFillObject,
                  {
                    backgroundColor: "rgba(0,0,0,0.3)",
                    opacity: blurAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 1],
                    }),
                  },
                ]}
              />

              <View style={styles.playerHud}>
                <Pressable onPress={onPlayPressed} style={styles.playBtn}>
                  <Text style={styles.playTxt}>
                    {isDone ? "Play / Pause" : "Preview (Muted)"}
                  </Text>
                </Pressable>
                <View style={styles.hudSpacer} />
                <Text style={styles.hudTime}>
                  {isDone ? "Final" : "In Progress"}
                </Text>
              </View>
            </View>
          </View>
        )}

        {job.status !== "done" && job.status !== "failed" && (
          <View style={[styles.card, { marginTop: 12 }]}>
            <Text style={styles.sectionH}>Studio Timeline</Text>
            <Timeline status={job.status} />
            <View style={styles.waitBox}>
              <Text style={{ color: "white" }}>{waitingSub(job.status)}</Text>
            </View>
          </View>
        )}

        {job.status === "failed" && job.error && (
          <View
            style={[styles.errorCard, { marginHorizontal: 16, marginTop: 12 }]}
          >
            <Text style={styles.errH}>Production halted</Text>
            <Text style={styles.errBody}>{job.error}</Text>
          </View>
        )}

        {isDone && playableUrl && (
          <View style={[styles.card, { marginTop: 12 }]}>
            <Text style={styles.sectionH}>Delivery</Text>
            {downloading ? (
              <View style={styles.dlProg}>
                <View
                  style={[
                    styles.dlFill,
                    { width: `${Math.round(downloadProg * 100)}%` },
                  ]}
                />
              </View>
            ) : null}
            <View style={styles.dlRow}>
              <Pressable
                onPress={onDownload}
                style={[styles.primaryBtn, { flex: 1 }]}
              >
                <Text style={styles.primaryTxt}>
                  {downloading
                    ? `Downloading… ${Math.round(downloadProg * 100)}%`
                    : "Download MP4"}
                </Text>
              </Pressable>
              {downloadPath ? (
                <Pressable
                  onPress={() =>
                    FileSystem.getContentUriAsync(downloadPath).then(() => {})
                  }
                  style={[styles.ghostBtn, { marginLeft: 8 }]}
                >
                  <Text style={styles.ghostTxt}>Open</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Timeline({ status }: { status: JobDetail["status"] }) {
  const steps = useMemo(() => buildSteps(status), [status]);
  return (
    <View style={styles.timeline}>
      {steps.map((s, idx) => (
        <View
          key={s.title}
          style={{
            flexDirection: "row",
            marginBottom: idx === steps.length - 1 ? 0 : 14,
          }}
        >
          <View style={{ width: 14, alignItems: "center" }}>
            <View
              style={[
                styles.dot,
                s.state === "done" && { backgroundColor: "#7CF5B9" },
                s.state === "running" && { backgroundColor: NEON },
              ]}
            />
            {idx !== steps.length - 1 ? <View style={styles.pipe} /> : null}
          </View>
          <View style={{ marginLeft: 10, flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.stepT}>{`${s.icon}  ${s.title}`}</Text>
              <View style={{ width: 8 }} />
              {s.state === "running" ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : s.state === "done" ? (
                <Text
                  style={{ color: "#7CF5B9", fontWeight: "800", fontSize: 12 }}
                >
                  Wrapped
                </Text>
              ) : null}
            </View>
            <Text style={styles.stepSub}>{s.blurb}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

type StepState = "pending" | "running" | "done";
type Step = { icon: string; title: string; blurb: string; state: StepState };

function buildSteps(s: JobDetail["status"]): Step[] {
  function isIn(block: string[]) {
    return block.includes(s);
  }
  const lumaBlock = [
    "generating_base_video",
    "luma_generating",
    "luma_polling",
  ];
  const faceBlock = ["faceswap_running", "faceswap"];
  const lipBlock = ["lipsync_running", "lipsync"];

  function after(tag: JobDetail["status"]) {
    const order: JobDetail["status"][] = [
      "queued",
      "generating_base_video",
      "luma_generating",
      "luma_polling",
      "base_ready",
      "faceswap_running",
      "faceswap",
      "faceswap_done",
      "tts_generating",
      "tts_done",
      "lipsync_running",
      "lipsync",
      "lipsync_done",
      "watermarking",
      "done",
      "failed",
    ];
    const si = order.indexOf(s);
    const ti = order.indexOf(tag);
    if (si < 0 || ti < 0) return false;
    return si > ti;
  }

  function mark(
    tag: "luma" | "base" | "face" | "tts" | "lip" | "wm" | "done"
  ): StepState {
    switch (tag) {
      case "luma":
        return isIn(lumaBlock)
          ? "running"
          : after("base_ready")
          ? "done"
          : "pending";
      case "base":
        return s === "base_ready"
          ? "running"
          : after("base_ready")
          ? "done"
          : "pending";
      case "face":
        return isIn(faceBlock)
          ? "running"
          : after("faceswap_done")
          ? "done"
          : "pending";
      case "tts":
        return s === "tts_generating"
          ? "running"
          : after("tts_done")
          ? "done"
          : "pending";
      case "lip":
        return isIn(lipBlock)
          ? "running"
          : after("lipsync_done")
          ? "done"
          : "pending";
      case "wm":
        return s === "watermarking"
          ? "running"
          : after("watermarking") || after("done")
          ? "done"
          : "pending";
      case "done":
        return s === "done" ? "done" : "pending";
    }
  }

  return [
    {
      icon: "🎥",
      title: "Master Shot (Luma)",
      blurb: "We film your base scene - motion and light.",
      state: mark("luma"),
    },
    {
      icon: "📤",
      title: "Upload Base",
      blurb: "We archive a stable copy for the studio preview.",
      state: mark("base"),
    },
    {
      icon: "🎭",
      title: "Casting (Face Swap)",
      blurb: "Your headshot becomes the star of the scene.",
      state: mark("face"),
    },
    {
      icon: "🎙️",
      title: "Voiceover (TTS)",
      blurb: "Record narration with chosen voice and pacing.",
      state: mark("tts"),
    },
    {
      icon: "🔊",
      title: "ADR (Lip Sync)",
      blurb: "Align lips and expressions to the VO.",
      state: mark("lip"),
    },
    {
      icon: "✨",
      title: "Final Cut (Watermark)",
      blurb: "Tasteful branding and fast-start export.",
      state: mark("wm"),
    },
    {
      icon: "🏁",
      title: "Picture Lock",
      blurb: "Your reel is ready to screen and share.",
      state: mark("done"),
    },
  ];
}

function waitingSub(s: JobDetail["status"]) {
  switch (s) {
    case "queued":
      return "Queued on the call sheet…";
    case "generating_base_video":
    case "luma_generating":
    case "luma_polling":
      return "Shooting base plates…";
    case "faceswap_running":
    case "faceswap":
      return "Casting your star into the scene…";
    case "tts_generating":
      return "Recording voiceover…";
    case "lipsync_running":
    case "lipsync":
      return "ADR session in progress…";
    case "watermarking":
      return "Final polish…";
    default:
      return "Working…";
  }
}

const styles = StyleSheet.create({
  topRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
    flex: 1,
    textAlign: "center",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: "rgba(215,247,109,0.12)",
  },
  badgeTxt: { color: "white", fontWeight: "700", fontSize: 12 },
  card: {
    backgroundColor: CARD,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },
  sectionH: { color: "#cfcfcf", fontSize: 13, fontWeight: "800" },
  body: { color: "white", marginTop: 6, lineHeight: 20 },

  playerWrap: {
    overflow: "hidden",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(215,247,109,0.25)",
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    aspectRatio: 9 / 16,
  },
  video: {
    width: "100%",
    height: undefined,
    aspectRatio: 9 / 16,
    backgroundColor: "#000",
  },
  poster: {
    width: "100%",
    height: undefined,
    aspectRatio: 9 / 16,
    backgroundColor: "#000",
  },

  playerHud: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  playBtn: {
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  playTxt: { color: "white", fontWeight: "800", fontSize: 12.5 },
  hudSpacer: { flex: 1 },
  hudTime: { color: "white", fontWeight: "700", fontSize: 12 },

  timeline: {
    marginTop: 10,
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(215,247,109,0.20)",
    padding: 14,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  pipe: {
    width: 2,
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginTop: 2,
    marginBottom: 2,
  },

  stepT: { color: "#cfcfcf", fontWeight: "800", fontSize: 13 },
  stepSub: { color: "#bdbdbd", marginTop: 6, fontSize: 12 },

  waitBox: {
    marginTop: 12,
    backgroundColor: "rgba(215,247,109,0.08)",
    borderColor: "rgba(215,247,109,0.25)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  errorCard: {
    backgroundColor: "rgba(255,0,0,0.12)",
    borderColor: "rgba(255,120,120,0.5)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  errH: { color: "#ff9f9f", fontWeight: "800", marginBottom: 6 },
  errBody: { color: "white" },

  dlRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  primaryBtn: {
    backgroundColor: NEON,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryTxt: { color: "#000", fontWeight: "900" },
  ghostBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  ghostTxt: { color: "white", fontWeight: "800" },

  dlProg: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#242424",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#303030",
  },
  dlFill: { height: "100%", backgroundColor: NEON },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  centerH: { marginTop: 12, color: "white", fontSize: 14, fontWeight: "800" },
  centerSub: { marginTop: 6, color: "#bdbdbd", fontSize: 12 },
});
