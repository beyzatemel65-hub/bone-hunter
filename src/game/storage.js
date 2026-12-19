import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'kemik-avcisi:progress:v1';

export const emptyProgress = (count) => ({
  stars: Array(count).fill(0),
  bestTime: Array(count).fill(null), // en fazla kalan süre
});

export async function loadProgress(count) {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyProgress(count);
    const data = JSON.parse(raw);
    const base = emptyProgress(count);
    return {
      stars: base.stars.map((v, i) => data.stars?.[i] ?? v),
      bestTime: base.bestTime.map((v, i) => data.bestTime?.[i] ?? v),
    };
  } catch {
    return emptyProgress(count);
  }
}

export async function saveProgress(progress) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // kayıt başarısız olursa oyun yine de devam eder
  }
}
