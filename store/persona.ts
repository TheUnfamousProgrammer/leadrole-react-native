import { create } from 'zustand';

type PersonaDraft = {
  displayName?: string;
  gender: 'male' | 'female' | 'other';
  ageRange?: string;
  ethnicity?: string;
  hair?: string;
  style?: string;
  selfieUri?: string;
  selfieUrl?: string;
  consent: boolean;
};

type PersonaState = PersonaDraft & {
  reset: () => void;
  setField: <K extends keyof PersonaDraft>(k: K, v: PersonaDraft[K]) => void;
  setSelfie: (uri?: string) => void;
  setSelfieUrl: (url?: string) => void;
};

const initial: PersonaDraft = {
  gender: 'male',
  consent: false
};

export const usePersona = create<PersonaState>((set) => ({
  ...initial,
  reset: () => set(() => ({ ...initial })),
  setField: (k, v) => set((s) => ({ ...s, [k]: v })),
  setSelfie: (uri) => set((s) => ({ ...s, selfieUri: uri })),
  setSelfieUrl: (url) => set((s) => ({ ...s, selfieUrl: url }))
}));