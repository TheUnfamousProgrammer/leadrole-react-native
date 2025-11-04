import {
  QueryClient,
  QueryClientProvider,
  focusManager,
} from "@tanstack/react-query";
import { Slot } from "expo-router";
import { useEffect, useMemo } from "react";
import { AppState } from "react-native";
import { storage } from "../lib/storage";
import { useAuth } from "../store/auth";

export default function RootLayout() {
  const { setAuth } = useAuth();

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
    []
  );

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      focusManager.setFocused(state === "active");
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.get("lr_user");
        const token = await storage.get("lr_token");
        if (raw) {
          const user = JSON.parse(raw);
          if (user?.id) setAuth({ user, token: token ?? "" });
        }
      } catch {}
    })();
  }, [setAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <Slot />
    </QueryClientProvider>
  );
}
