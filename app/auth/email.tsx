import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../../constants/Colors";
import { login, signup } from "../../lib/auth";
import { storage } from "../../lib/storage";
import { useAuth } from "../../store/auth";

const REQ_TIMEOUT_MS = 12000;
const USER_KEY = "lr_user";
const TOKEN_KEY = "lr_token";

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

export default function EmailAuth() {
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [userStr, token] = await Promise.all([
          storage.get(USER_KEY),
          storage.get(TOKEN_KEY),
        ]);
        if (!userStr || !token) return;

        const user = JSON.parse(userStr);
        if (cancelled) return;

        setAuth({ user, token });

        setChecking(true);
        const hasPersona = await checkPersonaExists(user.id);
        if (cancelled) return;

        router.replace(hasPersona ? "/(tabs)" : "/persona");
      } catch {
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const m = useMutation({
    mutationFn: async () => {
      if (mode === "signup") return signup(email.trim(), pwd);
      return login(email.trim(), pwd);
    },
    onSuccess: async (res) => {
      try {
        await storage.set(USER_KEY, JSON.stringify(res.user));
        await storage.set(TOKEN_KEY, res.token);
        setAuth({ user: res.user, token: res.token });

        if (mode === "signup") {
          router.replace("/persona");
          return;
        }

        setChecking(true);
        const hasPersona = await checkPersonaExists(res.user.id);
        router.replace(hasPersona ? "/(tabs)" : "/persona");
      } catch {
        router.replace("/persona");
      } finally {
        setChecking(false);
      }
    },
    onError: (e: any) => {
      setError(
        e?.response?.data?.error || e?.message || "Something went wrong"
      );
    },
  });

  const disabled =
    !email.includes("@") || pwd.length < 6 || m.isPending || checking;

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={styles.wrap}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Casting Call</Text>
        <View style={styles.switchRow}>
          <TouchableOpacity
            onPress={() => setMode("signup")}
            activeOpacity={0.9}
            style={[
              styles.switchChip,
              mode === "signup" && styles.switchChipActive,
            ]}
            disabled={m.isPending || checking}
          >
            <Text
              style={[
                styles.switchText,
                mode === "signup" && styles.switchTextActive,
              ]}
            >
              New Talent
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode("login")}
            activeOpacity={0.9}
            style={[
              styles.switchChip,
              mode === "login" && styles.switchChipActive,
            ]}
            disabled={m.isPending || checking}
          >
            <Text
              style={[
                styles.switchText,
                mode === "login" && styles.switchTextActive,
              ]}
            >
              Returning
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.form}>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={Colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!m.isPending && !checking}
          style={styles.input}
        />
        <TextInput
          value={pwd}
          onChangeText={setPwd}
          placeholder={
            mode === "signup" ? "Create password (min 6)" : "Password"
          }
          placeholderTextColor={Colors.textMuted}
          secureTextEntry
          editable={!m.isPending && !checking}
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            setError(null);
            m.mutate();
          }}
          disabled={disabled}
          style={[styles.cta, disabled && { opacity: 0.5 }]}
        >
          {m.isPending || checking ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.ctaText}>
              {mode === "signup" ? "Create Account" : "Log In"}
            </Text>
          )}
        </TouchableOpacity>
        <Text style={styles.terms}>
          By continuing you agree to the Terms and Conditions.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: Colors.bg, padding: 20 },
  header: { marginTop: 50, marginBottom: 16 },
  title: { color: Colors.text, fontFamily: "Montserrat-Bold", fontSize: 24 },
  switchRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  switchChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#222",
  },
  switchChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  switchText: { color: Colors.text, fontFamily: "Montserrat-Medium" },
  switchTextActive: { color: "#000", fontFamily: "Montserrat-SemiBold" },
  form: { gap: 12, marginTop: 8 },
  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "#222",
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
    fontFamily: "Montserrat-Regular",
  },
  error: { color: "#ff6b6b", marginTop: 6, fontFamily: "Montserrat-Medium" },
  footer: { marginTop: 16 },
  cta: {
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
  },
  ctaText: { color: "#000", fontFamily: "Montserrat-Bold", fontSize: 16 },
  terms: {
    marginTop: 10,
    textAlign: "center",
    color: Colors.textMuted,
    fontFamily: "Montserrat-Regular",
    fontSize: 12,
  },
});
