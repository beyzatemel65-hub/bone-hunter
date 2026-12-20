import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Bone from '../components/Bone';
import Dog from '../components/Dog';
import { THEMES } from '../components/themes';

export default function MenuScreen({ levels, progress, onPlay }) {
  const [t, setT] = useState(0);

  // Menüdeki köpek kuyruk sallasın
  useEffect(() => {
    let raf;
    const start = Date.now();
    const loop = () => {
      setT((Date.now() - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <View style={styles.root}>
      <View style={styles.left}>
        <View style={styles.hero}>
          <Dog x={0} y={0} scale={2.6} t={t} runPhase={t * 12} />
          <View style={{ position: 'absolute', left: 140, top: 18 + Math.sin(t * 3) * 4 }}>
            <Bone cx={0} cy={0} scale={2} rotate={-20} />
          </View>
        </View>
        <Text style={styles.title}>Kemik Avcısı</Text>
        <Text style={styles.subtitle}>Süre bitmeden bütün kemikleri topla!</Text>
        <View style={styles.howTo}>
          <Text style={styles.howToText}>◀ ▶  Ekranın sol yarısı: yürü</Text>
          <Text style={styles.howToText}>⤒  Ekranın sağ yarısı: zıpla (havada bir kez daha)</Text>
          <Text style={styles.howToText}>⚠  Dikene, kuşa çarpmak ya da düşmek: -3 saniye</Text>
        </View>
      </View>

      <ScrollView style={styles.right} contentContainerStyle={styles.levels}>
        {levels.map((lv, i) => {
          const locked = i > 0 && progress.stars[i - 1] === 0;
          const stars = progress.stars[i];
          const theme = THEMES[lv.theme];
          return (
            <Pressable
              key={lv.id}
              disabled={locked}
              onPress={() => onPlay(i)}
              style={({ pressed }) => [
                styles.levelCard,
                { backgroundColor: theme.sky, borderColor: theme.groundTop },
                locked && styles.locked,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <View style={styles.levelNum}>
                <Text style={styles.levelNumText}>{locked ? '🔒' : i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.levelName, lv.theme === 'night' && { color: '#fff' }]}>{lv.name}</Text>
                <Text style={[styles.levelInfo, lv.theme === 'night' && { color: '#dcd6ff' }]}>
                  {lv.subtitle} · 🦴 {lv.bones.length} · ⏱ {lv.time} sn
                </Text>
              </View>
              <Text style={styles.levelStars}>
                {'★'.repeat(stars)}
                <Text style={styles.levelStarsOff}>{'★'.repeat(3 - stars)}</Text>
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: '#fff3d6', paddingHorizontal: 40, paddingVertical: 20 },
  left: { flex: 1, justifyContent: 'center', paddingRight: 20 },
  hero: { height: 100, marginBottom: 8 },
  title: { fontSize: 42, fontWeight: '900', color: '#1d3557' },
  subtitle: { fontSize: 17, color: '#457b9d', marginBottom: 14 },
  howTo: { backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 14, padding: 12, gap: 4 },
  howToText: { fontSize: 14, color: '#1d3557' },
  right: { flex: 1 },
  levels: { gap: 12, justifyContent: 'center', flexGrow: 1 },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 16,
    borderBottomWidth: 6,
  },
  locked: { opacity: 0.45 },
  levelNum: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumText: { fontSize: 20, fontWeight: '900', color: '#1d3557' },
  levelName: { fontSize: 20, fontWeight: '800', color: '#1d3557' },
  levelInfo: { fontSize: 13, color: '#1d3557', opacity: 0.8 },
  levelStars: { fontSize: 22, color: '#f4a261' },
  levelStarsOff: { color: 'rgba(255,255,255,0.7)' },
});
