import { Platform } from 'react-native';
const key = 'anestesiahelppi.browse.v1';
export async function readBrowseMode() {
  try {
    return (
      (Platform.OS === 'web'
        ? window.localStorage.getItem(key)
        : await (await import('expo-sqlite/kv-store')).default.getItem(key)) ===
      'list'
    );
  } catch {
    return false;
  }
}
export async function writeBrowseMode(list: boolean) {
  const mode = list ? 'list' : 'deck';
  try {
    if (Platform.OS === 'web') window.localStorage.setItem(key, mode);
    else
      await (await import('expo-sqlite/kv-store')).default.setItem(key, mode);
  } catch {
    /* The session still retains the selection. */
  }
}
