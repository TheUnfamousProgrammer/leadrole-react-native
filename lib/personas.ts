export type PersonaPayload = {
  userId: string;
  displayName?: string;
  gender: 'male' | 'female' | 'other';
  ageRange?: string;
  ethnicity?: string;
  hair?: string;
  style?: string;
  faceKitURL: string;
  consent: boolean;
};

const DEFAULT_TIMEOUT = 15000;

function withTimeout(ms: number) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, cancel: () => clearTimeout(id) };
}

export async function createPersona(body: any) {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!base) throw new Error('Missing EXPO_PUBLIC_API_BASE_URL');

  const url = `${base.replace(/\/$/, '')}/persona/put`;
  const { signal, cancel } = withTimeout(DEFAULT_TIMEOUT);

  try {
    console.log('[createPersona] POST', url, body);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`persona_${res.status}${text ? `_${text}` : ''}`);
    }
    return res.json();
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('persona_timeout');
    }
    throw new Error(`persona_network_error_${err?.message || 'unknown'}`);
  } finally {
    cancel();
  }
}

export async function getPersona(userId: string) {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!base) throw new Error('Missing EXPO_PUBLIC_API_BASE_URL');

  const url = `${base.replace(/\/$/, '')}/persona/get/${encodeURIComponent(userId)}`;
  const { signal, cancel } = withTimeout(DEFAULT_TIMEOUT);

  try {
    console.log('[getPersona] GET', url);
    const res = await fetch(url, { method: 'GET', signal });
    if (res.status === 404) return null;
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`persona_get_${res.status}${text ? `_${text}` : ''}`);
    }
    return res.json();
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('persona_timeout');
    }
    throw new Error(`persona_network_error_${err?.message || 'unknown'}`);
  } finally {
    cancel();
  }
}