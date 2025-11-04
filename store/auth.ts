import { create } from "zustand";
import { storage } from "../lib/storage";

type User = { id: string; email: string };
type AuthState = {
  user: User | null;
  token: string | null;
  bootstrapped: boolean;
  setAuth: (p: { user: User; token: string }) => Promise<void>;
  restore: () => Promise<void>;
  logout: () => Promise<void>;
};

const USER_KEY = "lr_user";
const TOKEN_KEY = "lr_token";

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  bootstrapped: false,

  setAuth: async ({ user, token }) => {
    await storage.set(USER_KEY, JSON.stringify(user));
    await storage.set(TOKEN_KEY, token);
    set({ user, token });
  },

  restore: async () => {
    try {
      const u = await storage.get(USER_KEY);
      const t = await storage.get(TOKEN_KEY);
      if (u && t) {
        set({ user: JSON.parse(u), token: t, bootstrapped: true });
      } else {
        set({ user: null, token: null, bootstrapped: true });
      }
    } catch {
      set({ user: null, token: null, bootstrapped: true });
    }
  },

  logout: async () => {
    await storage.del(USER_KEY);
    await storage.del(TOKEN_KEY);
    set({ user: null, token: null });
  },
}));