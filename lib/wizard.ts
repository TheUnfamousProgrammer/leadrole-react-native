export type VideoSpec = {
  aspect_ratio: "9:16" | "16:9";
  duration: "5s" | "9s";
  resolution: "720p";
};

export type Narration = {
  text: string;
  language?: string;
  speed?: number;
};

export type SceneOptions = {
  sceneType: "Vlog" | "Cinematic" | "Interview" | "Story" | "MusicVideo" | "ProductAd";
  location: string;
  mood: string;
  cameraStyle: "SelfieVlog" | "Handheld" | "Tripod" | "SlowPan" | "Drone";
  lighting: string;
  outfit: string;
  video: VideoSpec;
  narration?: Narration;
};

export type WizardData = {
  originalPrompt: string;
  options: SceneOptions;
};

export const defaultVideo: VideoSpec = {
  aspect_ratio: "9:16",
  duration: "9s",
  resolution: "720p",
};

export const defaultScene: SceneOptions = {
  sceneType: "Vlog",
  location: "",
  mood: "",
  cameraStyle: "SelfieVlog",
  lighting: "",
  outfit: "",
  video: defaultVideo,
  narration: { text: "", language: "en", speed: undefined },
};

export const emptyWizard: WizardData = {
  originalPrompt: "",
  options: defaultScene,
};

export function prettyCap(s: string) {
  return s.replace(/\b\w/g, (m) => m.toUpperCase());
}

export function clamp(n: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, n));
}