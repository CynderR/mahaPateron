const probeStorage = (storage: Storage): void => {
  const key = '__sa_storage_probe__';
  storage.setItem(key, '1');
  storage.removeItem(key);
};

const memoryStorage = (): Storage => {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    key(index: number) {
      return Array.from(data.keys())[index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, String(value));
    }
  };
};

const replaceStorage = (name: 'localStorage' | 'sessionStorage'): void => {
  try {
    Object.defineProperty(window, name, {
      configurable: true,
      enumerable: true,
      value: memoryStorage()
    });
  } catch {
    // If the browser forbids replacing Storage, later reads may still fail.
  }
};

/**
 * Safari private mode, locked-down Firefox, and Brave shields can throw on
 * Storage access. Fall back to in-memory storage so the app still boots.
 */
export const ensureWebStorage = (): void => {
  if (typeof window === 'undefined') return;

  try {
    probeStorage(window.localStorage);
  } catch {
    replaceStorage('localStorage');
  }

  try {
    probeStorage(window.sessionStorage);
  } catch {
    replaceStorage('sessionStorage');
  }
};
