import { Preferences } from '@capacitor/preferences';
import { isNativeApp } from './platform';

const TOKEN_KEY = 'token';
const REMEMBER_ME_KEY = 'rememberMe';
const TOKEN_COOKIE = 'sa_token';
const REMEMBER_MAX_AGE_SECS = 30 * 24 * 60 * 60;

const cookiePath = (): string => {
  const base = String(process.env.PUBLIC_URL || '').replace(/\/$/, '');
  return base || '/';
};

const readCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq) === name) {
      try {
        return decodeURIComponent(part.slice(eq + 1));
      } catch {
        return part.slice(eq + 1);
      }
    }
  }
  return null;
};

const writeTokenCookie = (token: string, rememberMe: boolean): void => {
  if (typeof document === 'undefined') return;
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  const maxAge = rememberMe ? `; Max-Age=${REMEMBER_MAX_AGE_SECS}` : '';
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=${cookiePath()}; SameSite=Lax${maxAge}${secure}`;
};

const clearTokenCookie = (): void => {
  if (typeof document === 'undefined') return;
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${TOKEN_COOKIE}=; Path=${cookiePath()}; Max-Age=0; SameSite=Lax${secure}`;
};

const readWebToken = (): string | null => {
  try {
    const fromStorage = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (fromStorage) return fromStorage;
  } catch {
    // Fall through to the cookie copy of a remembered session.
  }

  const fromCookie = readCookie(TOKEN_COOKIE);
  if (!fromCookie) return null;

  try {
    localStorage.setItem(TOKEN_KEY, fromCookie);
    localStorage.setItem(REMEMBER_ME_KEY, 'true');
  } catch {
    // Cookie restore is enough for this page load.
  }
  return fromCookie;
};

/** Read JWT from native Preferences (app) or web storage (website). */
export const getStoredToken = async (): Promise<string | null> => {
  if (isNativeApp()) {
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    return value;
  }
  return readWebToken();
};

/** Sync helper used by stream loader — Preferences may not be ready; fall back to memory/local. */
export const getStoredTokenSync = (): string | null => {
  if (typeof window === 'undefined') return null;
  if (isNativeApp()) {
    try {
      return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }
  return readWebToken();
};

export const persistToken = async (token: string, rememberMe: boolean): Promise<void> => {
  if (isNativeApp()) {
    // Native always persists across restarts (app sessions are long-lived).
    await Preferences.set({ key: TOKEN_KEY, value: token });
    await Preferences.set({ key: REMEMBER_ME_KEY, value: 'true' });
    // Mirror into localStorage so sync readers (streamLoader) still work.
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(REMEMBER_ME_KEY, 'true');
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      // Native Preferences already stored the session.
    }
    return;
  }

  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(REMEMBER_ME_KEY, 'true');
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(REMEMBER_ME_KEY, 'false');
    }
  } catch {
    // Cookie fallback below still keeps a remembered browser session.
  }

  try {
    if (rememberMe) {
      writeTokenCookie(token, true);
    } else {
      clearTokenCookie();
    }
  } catch {
    // Session stays in memory via AuthContext even if cookies are blocked.
  }
};

export const clearStoredToken = async (): Promise<void> => {
  if (isNativeApp()) {
    await Preferences.remove({ key: TOKEN_KEY });
    await Preferences.remove({ key: REMEMBER_ME_KEY });
  }
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
  try {
    clearTokenCookie();
  } catch {
    // ignore
  }
};
