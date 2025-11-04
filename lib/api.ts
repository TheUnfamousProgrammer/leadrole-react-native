import axios from 'axios';
import Constants from 'expo-constants';

const BASE_URL =
  (Constants.expoConfig?.extra as any)?.apiBaseUrl ??
  (Constants.manifest2?.extra as any)?.apiBaseUrl ??
  'http://localhost:3000/api';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

export function apiBase() {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!base) throw new Error('Missing EXPO_PUBLIC_API_BASE_URL');
  return base.replace(/\/$/, '');
}

api.interceptors.request.use((config) => {
  return config;
});