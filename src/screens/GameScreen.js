import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Bird from '../components/Bird';
import Bone from '../components/Bone';
import Dog from '../components/Dog';
import { THEMES } from '../components/themes';
import { Background, Flag, LevelLayer, Mover } from '../components/World';
import { DOG_W, WORLD_H } from '../game/constants';
import { birdPos, createState, starsFor, step } from '../game/engine';

const SUBSTEP = 1 / 120;

function formatTime(t) {
  const s = Math.max(0, Math.ceil(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function GameScreen({ level, levelIndex, hasNext, onExit, onNext, onWin }) {
  const { width, height } = useWindowDimensions();
  const scale = height / WORLD_H;
  const viewW = width / scale;
  const theme = THEMES[level.theme];

  const stateRef = useRef(null);
  const camRef = useRef(0);
  const inputRef = useRef({ left: false, right: false, jumpHeld: false, jumpQueued: false });
  const pausedRef = useRef(false);
  const reportedRef = useRef(false);
  const [, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(0);

  if (stateRef.current === null || stateRef.current.runId !== runId) {
    stateRef.current = { ...createState(level), runId };
    camRef.current = 0;
    reportedRef.current = false;
  }

  // Oyun döngüsü
  useEffect(() => {
    let raf;
    let last = null;
    let acc = 0;
    const loop = (ts) => {
      if (last === null) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      const s = stateRef.current;
      if (!pausedRef.current && s.status === 'playing') {
        acc += dt;
        const inp = inputRef.current;
        let first = true;
        while (acc >= SUBSTEP) {
          step(s, level, { ...inp, jumpPressed: first && inp.jumpQueued }, SUBSTEP);
          if (first) inp.jumpQueued = false;
          first = false;
          acc -= SUBSTEP;
        }
        // Kamera köpeği yumuşakça takip eder
        const target = Math.max(0, Math.min(level.width - viewW, s.dog.x + DOG_W / 2 - viewW * 0.4));
        camRef.current += (target - camRef.current) * Math.min(1, dt * 8);

        if (s.status === 'won' && !reportedRef.current) {
          reportedRef.current = true;
          onWin(levelIndex, starsFor(level, s.timeLeft), s.timeLeft);
        }
      }
      setFrame((f) => (f + 1) % 1000000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [level, levelIndex, viewW, onWin, runId]);

  // Klavye (web'de bilgisayardan oynamak için)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const set = (e, down) => {
      const k = e.key;
      const inp = inputRef.current;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') inp.left = down;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') inp.right = down;
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
        if (down && !inp.jumpHeld) inp.jumpQueued = true;
        inp.jumpHeld = down;
      } else if (down && (k === 'Escape' || k === 'p' || k === 'P')) {
        togglePause();
      } else return;
      e.preventDefault();
    };
    const kd = (e) => set(e, true);
    const ku = (e) => set(e, false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  });

  // Dokunmatik kontroller: çoklu dokunuşu desteklemek için tek bir katman
  // tüm parmakları okur. Sol yarı: yürü, sağ yarı: zıpla.
  const readTouches = (e) => {
    const inp = inputRef.current;
    let left = false;
    let right = false;
    let jump = false;
    for (const t of e.nativeEvent.touches) {
      const x = t.pageX;
      if (x < width * 0.22) left = true;
      else if (x < width * 0.5) right = true;
      else jump = true;
    }
    if (jump && !inp.jumpHeld) inp.jumpQueued = true;
    inp.left = left;
    inp.right = right;
    inp.jumpHeld = jump;
  };

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  const restart = () => {
    pausedRef.current = false;
    setPaused(false);
    inputRef.current = { left: false, right: false, jumpHeld: false, jumpQueued: false };
    setRunId((r) => r + 1);
  };

  const s = stateRef.current;
  const d = s.dog;
  const cam = camRef.current;
  const inp = inputRef.current;
  const lowTime = s.timeLeft <= 10;
  const hudColor = theme.hud;
  const total = level.bones.length;
  const stars = s.status === 'won' ? starsFor(level, s.timeLeft) : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.sky }]}>
      {/* Paralaks arka plan */}
      <View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: -cam * 0.4 * scale }] }}>
        <Background theme={theme} themeName={level.theme} scale={scale} width={width} levelWidth={level.width} />
      </View>

      {/* Oyun dünyası */}
      <View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: -cam * scale }] }}>
        <LevelLayer level={level} theme={theme} scale={scale} />
        {level.checkpoints.map((cp, i) => (
          <Flag key={i} cp={cp} reached={i <= s.checkpointIdx} scale={scale} />
        ))}
        {s.movers.map((m, i) => (
          <Mover key={i} m={m} theme={theme} scale={scale} />
        ))}
        {level.bones.map((b, i) =>
          s.collected[i] ? null : (
            <Bone key={i} cx={b.x} cy={b.y + Math.sin(s.t * 3 + i) * 3} scale={scale} rotate={-20 + Math.sin(s.t * 2 + i) * 8} />
          )
        )}
        {(level.birds || []).map((b, i) => {
          const p = birdPos(b, s.t);
          return <Bird key={`bird${i}`} x={p.x} y={p.y} dir={p.dir} t={s.t} scale={scale} color={theme.bird} />;
        })}
        <Dog
          x={d.x}
          y={d.y}
          scale={scale}
          facing={d.facing}
          runPhase={d.runPhase}
          onGround={d.onGround}
          vy={d.vy}
          invuln={d.invuln}
          t={s.t}
          glow={level.theme === 'night'}
        />
        {s.popups.map((p) => (
          <Text
            key={p.id}
            style={[
              styles.popup,
              { left: (p.x - 100) * scale, top: (p.y - p.age * 40) * scale, color: p.color, opacity: 1 - p.age, fontSize: 16 * scale },
            ]}
          >
            {p.text}
          </Text>
        ))}
      </View>

      {/* Dokunma katmanı */}
      <View
        style={StyleSheet.absoluteFill}
        onTouchStart={readTouches}
        onTouchMove={readTouches}
        onTouchEnd={readTouches}
        onTouchCancel={readTouches}
      />

      {/* Kontrol ipuçları */}
      <View pointerEvents="none" style={[styles.pad, { left: width * 0.11 - 32 }, inp.left && styles.padActive]}>
        <Text style={styles.padText}>◀</Text>
      </View>
      <View pointerEvents="none" style={[styles.pad, { left: width * 0.33 - 32 }, inp.right && styles.padActive]}>
        <Text style={styles.padText}>▶</Text>
      </View>
      <View pointerEvents="none" style={[styles.pad, styles.jumpPad, { right: width * 0.08 }, inp.jumpHeld && styles.padActive]}>
        <Text style={[styles.padText, { fontSize: 15 }]}>ZIPLA</Text>
      </View>

      {/* Üst bilgi çubuğu */}
      <View style={styles.hud} pointerEvents="box-none">
        <View style={styles.hudBox}>
          <Text style={styles.hudBone}>🦴</Text>
          <Text style={[styles.hudText, { color: hudColor }]}>
            {s.collectedCount}/{total}
          </Text>
        </View>
        <View style={[styles.hudBox, lowTime && styles.hudBoxDanger]}>
          <Text style={[styles.hudText, { color: lowTime ? '#fff' : hudColor }]}>⏱ {formatTime(s.timeLeft)}</Text>
        </View>
        <Pressable onPress={togglePause} style={styles.pauseBtn} hitSlop={10}>
          <Text style={styles.pauseText}>II</Text>
        </Pressable>
      </View>

      {/* Duraklatma */}
      {paused && s.status === 'playing' && (
        <View style={styles.overlay}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Duraklatıldı</Text>
            <MenuButton label="Devam et" onPress={togglePause} primary />
            <MenuButton label="Baştan başla" onPress={restart} />
            <MenuButton label="Ana menü" onPress={onExit} />
          </View>
        </View>
      )}

      {/* Sonuç */}
      {s.status !== 'playing' && (
        <View style={styles.overlay}>
          <View style={styles.card}>
            {s.status === 'won' ? (
              <>
                <Text style={styles.cardTitle}>Bütün kemikler toplandı! 🐶</Text>
                <Text style={styles.stars}>{'★'.repeat(stars)}<Text style={styles.starsOff}>{'★'.repeat(3 - stars)}</Text></Text>
                <Text style={styles.cardSub}>Kalan süre: {s.timeLeft.toFixed(1)} sn</Text>
                {hasNext && <MenuButton label="Sonraki bölüm" onPress={onNext} primary />}
                <MenuButton label="Tekrar oyna" onPress={restart} primary={!hasNext} />
              </>
            ) : (
              <>
                <Text style={styles.cardTitle}>Süre bitti! ⏰</Text>
                <Text style={styles.cardSub}>
                  {s.collectedCount}/{total} kemik toplandı. Bir daha dene!
                </Text>
                <MenuButton label="Tekrar dene" onPress={restart} primary />
              </>
            )}
            <MenuButton label="Ana menü" onPress={onExit} />
          </View>
        </View>
      )}
    </View>
  );
}

function MenuButton({ label, onPress, primary }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.btn, primary && styles.btnPrimary, pressed && { opacity: 0.75 }]}
    >
      <Text style={[styles.btnText, primary && styles.btnTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  popup: {
    position: 'absolute',
    width: 200,
    textAlign: 'center',
    fontWeight: '900',
    textShadowColor: 'rgba(255,255,255,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  pad: {
    position: 'absolute',
    bottom: 22,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpPad: { width: 84, height: 84, borderRadius: 42 },
  padActive: { backgroundColor: 'rgba(255,255,255,0.6)' },
  padText: { color: '#1d3557', fontSize: 22, fontWeight: '900' },
  hud: {
    position: 'absolute',
    top: 12,
    left: 40,
    right: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hudBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    minWidth: 96,
    justifyContent: 'center',
  },
  hudBoxDanger: { backgroundColor: '#e63946' },
  hudBone: { fontSize: 18, marginRight: 6 },
  hudText: { fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] },
  pauseBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseText: { fontSize: 18, fontWeight: '900', color: '#1d3557' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fffaf0',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 28,
    minWidth: 300,
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: { fontSize: 22, fontWeight: '900', color: '#1d3557', textAlign: 'center' },
  cardSub: { fontSize: 15, color: '#495057', marginBottom: 4 },
  stars: { fontSize: 34, color: '#f4a261', letterSpacing: 4 },
  starsOff: { color: '#dee2e6' },
  btn: {
    alignSelf: 'stretch',
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#e9ecef',
    alignItems: 'center',
  },
  btnPrimary: { backgroundColor: '#1d3557' },
  btnText: { fontSize: 16, fontWeight: '700', color: '#1d3557' },
  btnTextPrimary: { color: '#ffffff' },
});
