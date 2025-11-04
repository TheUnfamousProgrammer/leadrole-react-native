import { storage } from "./storage";

export type CreateJobPayload = {
  userId: string;
  prompt: string;
  options: any;
  resumeFrom?: "auto";
  base_video_stream_id?: string | null;
  base_video_url?: string | null;
  luma_id?: string | null;
};

function idemKey() {
  return `lr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function createJob(payload: CreateJobPayload) {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("Missing EXPO_PUBLIC_API_BASE_URL");
  const url = `${base.replace(/\/$/, "")}/jobs/create`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idemKey(),
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `create_failed_${res.status}`);
  }
  return res.json() as Promise<{ jobId: string; prompt: string; reused?: boolean }>;
}

export async function currentUserId() {
  const raw = await storage.get("lr_user");
  if (!raw) return null;
  try {
    const user = JSON.parse(raw);
    return user?.id || null;
  } catch {
    return null;
  }
}