import AsyncStorage from '@react-native-async-storage/async-storage';

// Small JSON helpers on top of the phone's storage. A failing storage only
// costs us the saved data, so errors are swallowed.

export async function loadJson(key: string): Promise<unknown> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Saving null removes the key.
export async function saveJson(key: string, value: unknown): Promise<void> {
  try {
    if (value === null) await AsyncStorage.removeItem(key);
    else await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignored
  }
}

export const SETTINGS_KEY = 'rosadots.settings';
export const PROGRESS_KEY = 'rosadots.progress';
