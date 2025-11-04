import axios from 'axios';
import { apiBase } from './api';

export type JobSummary = {
  updated_at: any;
  id: string;
  status: string;
  created_at: number;
  assets?: {
    image?: string;
    progress_thumb_url?: string;
    final_url?: string | null;
  };
};

export type JobsPage = {
  items: JobSummary[];
  cursor?: string | null;
};

const ACTIVE_STATUSES = new Set([
  'queued',
  'generating_base_video',
  'luma_generating',
  'luma_polling',
  'base_ready',
  'faceswap_running',
  'faceswap',
  'faceswap_done',
  'tts_generating',
  'tts_done',
  'lipsync_running',
  'lipsync',
  'lipsync_done',
  'watermarking',
]);

export function jobIsActive(s: string) {
  return ACTIVE_STATUSES.has(s);
}

export async function fetchJobs(params: { userId: string; limit?: number; cursor?: string | null; signal?: AbortSignal }) {
  const { userId, limit = 20, cursor } = params;
  const url = `${apiBase()}/jobs/list/${encodeURIComponent(userId)}`;
  const { data } = await axios.get<JobsPage>(url, {
    params: { limit, cursor },
    signal: params.signal,
  });
  return data;
}