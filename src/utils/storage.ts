const memoryFallback = new Map<string, string>();

function getWebStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore private-mode / quota errors
  }
  return null;
}

export function readStoredJson<T>(key: string): T | null {
  try {
    const storage = getWebStorage();
    const raw = storage ? storage.getItem(key) : memoryFallback.get(key) ?? null;
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStoredJson(key: string, value: unknown): void {
  try {
    const raw = JSON.stringify(value);
    const storage = getWebStorage();
    if (storage) {
      storage.setItem(key, raw);
    } else {
      memoryFallback.set(key, raw);
    }
  } catch {
    // Ignore quota errors
  }
}

export function getOrCreateGuestId(): string {
  const key = 'seer:guestId:v1';
  const existing = readStoredJson<string>(key);
  if (existing && typeof existing === 'string' && existing.length >= 8) {
    return existing;
  }
  const generated =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? `guest-${globalThis.crypto.randomUUID()}`
      : `guest-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 10)}`;
  writeStoredJson(key, generated);
  return generated;
}
