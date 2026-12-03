/**
 * Dev-only persistent settings, stored as one JSON object in localStorage.
 * Use only behind `import.meta.env.DEV` so the module is dropped from production builds.
 * To store something new, add an optional field to DevSettings.
 */
export interface DevSettings {
  playerStart?: { x: number; y: number };
}

const STORAGE_KEY = 'sunrise-mario:dev';

function read(): DevSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DevSettings) : {};
  } catch (error) {
    console.warn('[dev-storage] Could not read settings', error);
    return {};
  }
}

function write(settings: DevSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.warn('[dev-storage] Could not write settings', error);
  }
}

export const devStorage = {
  get<K extends keyof DevSettings>(key: K): DevSettings[K] {
    return read()[key];
  },
  set<K extends keyof DevSettings>(key: K, value: DevSettings[K]): void {
    write({ ...read(), [key]: value });
  },
  remove(key: keyof DevSettings): void {
    const settings = read();
    delete settings[key];
    write(settings);
  },
};
