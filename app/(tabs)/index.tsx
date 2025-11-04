import { Ionicons } from "@expo/vector-icons";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  Text,
  View,
} from "react-native";
import { fetchJobs, jobIsActive, JobSummary } from "../../lib/jobs";
import { storage } from "../../lib/storage";
import { useAuth } from "../../store/auth";

const BG = "#181818";
const NEON = "#D7F76D";
const CARD = "#1B1B1B";
const BORDER = "rgba(215,247,109,0.22)";
const REQ_TIMEOUT_MS = 12000;

async function checkPersonaExists(userId: string) {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("Missing EXPO_PUBLIC_API_BASE_URL");
  const url = `${base.replace(/\/$/, "")}/persona/get/${encodeURIComponent(
    userId
  )}`;

  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), REQ_TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: "GET", signal: ctrl.signal });
    if (res.status === 200) return true;
    if (res.status === 404) return false;
    return false;
  } finally {
    clearTimeout(to);
  }
}

function titleFor(status: JobSummary["status"]) {
  switch (status) {
    case "queued":
    case "validating_inputs":
      return "Queued for Studio";
    case "generating_base_video":
      return "Shooting Your Scene";
    case "faceswap":
      return "Casting Face to Lead";
    case "tts_generating":
      return "Recording Voiceover";
    case "lipsync":
      return "Lip-Syncing Performance";
    case "watermarking":
      return "Final Touch";
    case "done":
      return "Premiere Ready";
    case "failed":
    default:
      return "Production Halted";
  }
}

function blurbFor(status: JobSummary["status"]) {
  switch (status) {
    case "queued":
      return "Your production is in line.";
    case "validating_inputs":
      return "Checking script and assets.";
    case "generating_base_video":
      return "Building the base take.";
    case "faceswap":
      return "Applying your persona to the hero.";
    case "tts_generating":
      return "Synthesizing narration.";
    case "lipsync":
      return "Aligning lips and micro-expressions.";
    case "watermarking":
      return "Branding and export.";
    case "done":
      return "Tap to view your final cut.";
    case "failed":
    default:
      return "Tap to review and retry.";
  }
}

function chipFor(status: JobSummary["status"]) {
  switch (status) {
    case "done":
      return { bg: "#0F5132", fg: "#7CF5B9", label: "FINAL CUT" };
    case "failed":
      return { bg: "#4B1D1D", fg: "#FF8A8A", label: "HALTED" };
    case "queued":
    case "validating_inputs":
      return { bg: "#2A2A2A", fg: NEON, label: "QUEUED" };
    case "generating_base_video":
      return { bg: "#11212A", fg: "#77E1FF", label: "SHOOTING" };
    case "faceswap":
      return { bg: "#1F1530", fg: "#B794F4", label: "CASTING" };
    case "tts_generating":
      return { bg: "#1E2B1E", fg: "#B9FF66", label: "VOICEOVER" };
    case "lipsync":
      return { bg: "#282018", fg: "#FFD27A", label: "LIP SYNC" };
    case "watermarking":
      return { bg: "#222222", fg: "#E2E2E2", label: "BRANDING" };
    default:
      return { bg: "#2A2A2A", fg: "#E0E0E0", label: status.toUpperCase() };
  }
}

function formatWhen(ms?: number) {
  if (!ms) return "";
  const dt = new Date(ms);
  return dt.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MyProductionsTab() {
  const router = useRouter();
  const qc = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);
  const { setAuth } = useAuth();

  const [booting, setBooting] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [personaReady, setPersonaReady] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.get("lr_user");
        if (!raw) {
          router.replace("/auth/email");
          return;
        }
        const user = JSON.parse(raw);
        if (!user?.id) {
          router.replace("/auth/email");
          return;
        }
        setUserId(user.id);
        const hasPersona = await checkPersonaExists(user.id);
        if (!hasPersona) {
          router.replace("/persona");
          return;
        }
        setPersonaReady(true);
      } catch {
        router.replace("/auth/email");
      } finally {
        setBooting(false);
      }
    })();
  }, [router]);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isRefetching,
    isPaused,
  } = useInfiniteQuery({
    queryKey: ["jobs", userId],
    queryFn: ({ pageParam }) => {
      if (!userId) throw new Error("no_user");
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      return fetchJobs({
        userId,
        limit: 12,
        cursor: pageParam ?? null,
        signal: ctrl.signal,
      });
    },
    enabled: !!userId && personaReady === true && !booting,
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.cursor ?? null,
  });

  const items = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data]
  );
  const hasActive = items.some((j) => jobIsActive(j.status));

  const onRefresh = useCallback(() => refetch(), [refetch]);
  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleLogout = useCallback(async () => {
    try {
      abortRef.current?.abort();
      await storage.del("lr_user");
      await storage.del("lr_token");
      setAuth({ user: null as any, token: "" });
      await qc.clear();
      router.replace("/auth/email");
    } catch {
      router.replace("/auth/email");
    }
  }, [qc, router, setAuth]);

  const renderItem = ({ item }: { item: JobSummary }) => {
    const chip = chipFor(item.status);
    return (
      <Pressable
        onPress={() => router.push(`/job/${item.id}`)}
        style={({ pressed }) => [
          {
            borderRadius: 16,
            overflow: "hidden",
            backgroundColor: CARD,
            borderWidth: 1,
            borderColor: BORDER,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View
          style={{
            height: 6,
            backgroundColor: "transparent",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: -40,
              right: -40,
              top: -40,
              bottom: 0,
              transform: [{ rotate: "2deg" }],
              backgroundColor: "rgba(215,247,109,0.18)",
            }}
          />
        </View>

        <View style={{ padding: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: chip.fg + "66",
                backgroundColor: chip.bg,
              }}
            >
              <Text
                style={{
                  color: chip.fg,
                  fontWeight: "800",
                  fontSize: 11.5,
                  letterSpacing: 0.4,
                }}
              >
                {chip.label}
              </Text>
            </View>
            <View style={{ flex: 1 }} />
            <Text style={{ color: "#bdbdbd", fontSize: 12, fontWeight: "700" }}>
              {formatWhen(item.created_at || item.updated_at)}
            </Text>
          </View>

          <Text
            style={{
              marginTop: 10,
              color: "white",
              fontSize: 16.5,
              fontWeight: "800",
            }}
            numberOfLines={1}
          >
            {titleFor(item.status)}
          </Text>
          <Text
            style={{
              marginTop: 6,
              color: "#cfcfcf",
              fontSize: 13,
              lineHeight: 18,
            }}
            numberOfLines={2}
          >
            {blurbFor(item.status)}
          </Text>

          <View
            style={{
              marginTop: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: "#9f9f9f", fontSize: 12 }}>
              ID {item.id.slice(0, 6)}…
            </Text>
            <View
              style={{
                flexDirection: "row",
                gap: 12,
                alignItems: "center",
              }}
            >
              {item.status === "done" ? (
                <Text style={{ color: "#7CF5B9", fontWeight: "800" }}>
                  Ready to Play
                </Text>
              ) : item.status === "failed" ? (
                <Text style={{ color: "#FF8A8A", fontWeight: "800" }}>
                  Needs Attention
                </Text>
              ) : (
                <Text style={{ color: NEON, fontWeight: "800" }}>
                  In Progress
                </Text>
              )}
              <Ionicons
                name="chevron-forward"
                size={18}
                color="rgba(255,255,255,0.8)"
              />
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  if (booting || personaReady === null) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <ActivityIndicator color={NEON} />
          <Text
            style={{
              marginTop: 12,
              color: "white",
              fontSize: 14,
              fontWeight: "700",
            }}
          >
            Getting your studio ready…
          </Text>
          <Text style={{ marginTop: 6, color: "#c6c6c6", fontSize: 12 }}>
            Loading persona and productions
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 6,
          paddingBottom: 10,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Text
          style={{ color: "white", fontSize: 22, fontWeight: "800", flex: 1 }}
        >
          My Productions
        </Text>

        <Pressable
          onPress={() =>
            userId && qc.invalidateQueries({ queryKey: ["jobs", userId] })
          }
          style={{ padding: 8, marginRight: 4 }}
          accessibilityLabel="Refresh productions"
        >
          <Ionicons name="refresh" size={22} color="#aaa" />
        </Pressable>

        <Pressable
          onPress={handleLogout}
          style={{ padding: 8 }}
          accessibilityLabel="Log out"
        >
          <Ionicons name="log-out-outline" size={22} color="#ff5b5b" />
        </Pressable>
      </View>

      {isLoading || isPaused ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator color={NEON} />
        </View>
      ) : items.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 16,
              fontWeight: "700",
              marginBottom: 8,
            }}
          >
            No productions yet
          </Text>
          <Text style={{ color: "#bdbdbd", textAlign: "center" }}>
            Tap the button to start your first scene. You’ll see it here while
            it’s being produced.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              tintColor={NEON}
              refreshing={isRefetching}
              onRefresh={onRefresh}
            />
          }
          onEndReachedThreshold={0.4}
          onEndReached={onEndReached}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={{ paddingVertical: 16, alignItems: "center" }}>
                <ActivityIndicator color={NEON} />
              </View>
            ) : null
          }
        />
      )}

      <Pressable
        onPress={() => (hasActive ? null : router.push("/(wizard)/scene"))}
        disabled={hasActive}
        style={{
          position: "absolute",
          right: 18,
          bottom: 24,
          backgroundColor: hasActive ? "rgba(215,247,109,0.35)" : NEON,
          borderRadius: 999,
          paddingHorizontal: 18,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          shadowColor: "#000",
          shadowOpacity: 0.4,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Ionicons
          name="add-circle"
          size={18}
          color={hasActive ? "#1a1a1a" : "#000"}
        />
        <Text
          style={{ color: hasActive ? "#1a1a1a" : "#000", fontWeight: "800" }}
        >
          New Production
        </Text>
      </Pressable>

      {hasActive ? (
        <View
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 92,
            backgroundColor: "rgba(215,247,109,0.10)",
            borderColor: "rgba(215,247,109,0.35)",
            borderWidth: 1,
            borderRadius: 12,
            padding: 12,
          }}
        >
          <Text style={{ color: "white", textAlign: "center" }}>
            A production is already running. Please wait for it to finish before
            starting a new one.
          </Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}
