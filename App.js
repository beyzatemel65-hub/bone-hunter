import { StatusBar } from 'expo-status-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LEVELS } from './src/game/levels';
import { emptyProgress, loadProgress, saveProgress } from './src/game/storage';
import GameScreen from './src/screens/GameScreen';
import MenuScreen from './src/screens/MenuScreen';

export default function App() {
  const { width, height } = useWindowDimensions();
  const [progress, setProgress] = useState(() => emptyProgress(LEVELS.length));
  const [levelIndex, setLevelIndex] = useState(null); // null = menü

  useEffect(() => {
    if (Platform.OS !== 'web') {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    }
    loadProgress(LEVELS.length).then(setProgress);
  }, []);

  const handleWin = useCallback((index, stars, timeLeft) => {
    setProgress((prev) => {
      const next = {
        stars: prev.stars.map((v, i) => (i === index ? Math.max(v, stars) : v)),
        bestTime: prev.bestTime.map((v, i) => (i === index ? Math.max(v ?? 0, timeLeft) : v)),
      };
      saveProgress(next);
      return next;
    });
  }, []);

  if (height > width) {
    return (
      <View style={styles.rotate}>
        <StatusBar hidden />
        <Text style={styles.rotateIcon}>📱↻</Text>
        <Text style={styles.rotateText}>Oynamak için telefonunu yan çevir</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {levelIndex === null ? (
        <MenuScreen levels={LEVELS} progress={progress} onPlay={setLevelIndex} />
      ) : (
        <GameScreen
          key={levelIndex}
          level={LEVELS[levelIndex]}
          levelIndex={levelIndex}
          hasNext={levelIndex < LEVELS.length - 1}
          onWin={handleWin}
          onExit={() => setLevelIndex(null)}
          onNext={() => setLevelIndex(levelIndex + 1)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  rotate: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff3d6', padding: 30 },
  rotateIcon: { fontSize: 56, marginBottom: 12 },
  rotateText: { fontSize: 20, fontWeight: '700', color: '#1d3557', textAlign: 'center' },
});
