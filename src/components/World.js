import { memo } from 'react';
import { View } from 'react-native';
import { WORLD_H } from '../game/constants';

const abs = (scale, x, y, w, h, extra) => ({
  position: 'absolute',
  left: x * scale,
  top: y * scale,
  width: w * scale,
  height: h * scale,
  ...extra,
});

// Basit, her seferinde aynı sonucu veren rastgele sayı üreteci
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Arka plan: gökyüzü sabit, uzak katman yavaş kayar (paralaks). */
export const Background = memo(function Background({ theme, themeName, scale, width, levelWidth }) {
  const r = rng(levelWidth);
  const farWidth = levelWidth * 0.4 + width / scale;
  const items = [];

  if (themeName === 'park') {
    for (let x = -100; x < farWidth; x += 220 + r() * 120) {
      const w = 260 + r() * 160;
      const h = 90 + r() * 70;
      items.push(<View key={`h${x}`} style={abs(scale, x, 330 - h, w, h * 2, { backgroundColor: r() > 0.5 ? theme.far : theme.farDark, borderRadius: (w / 2) * scale })} />);
    }
    for (let x = 0; x < farWidth; x += 300 + r() * 200) {
      const y = 40 + r() * 80;
      items.push(
        <View key={`c${x}`} style={abs(scale, x, y, 110, 34, {})}>
          <View style={abs(scale, 0, 12, 110, 22, { backgroundColor: '#fff', borderRadius: 11 * scale })} />
          <View style={abs(scale, 20, 0, 44, 34, { backgroundColor: '#fff', borderRadius: 22 * scale })} />
          <View style={abs(scale, 52, 5, 36, 28, { backgroundColor: '#fff', borderRadius: 18 * scale })} />
        </View>
      );
    }
  } else if (themeName === 'city') {
    items.push(<View key="sun" style={abs(scale, 260, 70, 110, 110, { backgroundColor: '#ffd29a', borderRadius: 55 * scale })} />);
    for (let x = -40; x < farWidth; x += 70 + r() * 40) {
      const w = 60 + r() * 50;
      const h = 110 + r() * 170;
      const color = r() > 0.5 ? theme.far : theme.farDark;
      const windows = [];
      for (let wy = 14; wy < h - 20; wy += 22) {
        for (let wx = 10; wx < w - 14; wx += 18) {
          if (r() > 0.55) windows.push(<View key={`${wx}-${wy}`} style={abs(scale, wx, wy, 7, 10, { backgroundColor: 'rgba(255,230,180,0.55)' })} />);
        }
      }
      items.push(<View key={`b${x}`} style={abs(scale, x, 345 - h, w, h, { backgroundColor: color })}>{windows}</View>);
    }
  } else {
    items.push(<View key="moon" style={abs(scale, 300, 50, 70, 70, { backgroundColor: '#fff4c2', borderRadius: 35 * scale })} />);
    items.push(<View key="moonc" style={abs(scale, 318, 40, 64, 64, { backgroundColor: theme.sky, borderRadius: 32 * scale })} />);
    for (let i = 0; i < farWidth / 12; i++) {
      const s = 1.5 + r() * 2.5;
      items.push(<View key={`s${i}`} style={abs(scale, r() * farWidth, r() * 260, s, s, { backgroundColor: '#ffffff', opacity: 0.4 + r() * 0.6, borderRadius: s * scale })} />);
    }
    for (let x = -100; x < farWidth; x += 160 + r() * 120) {
      const w = 220 + r() * 160;
      const h = 70 + r() * 80;
      items.push(<View key={`h${x}`} style={abs(scale, x, 340 - h, w, h * 2, { backgroundColor: r() > 0.5 ? theme.far : theme.farDark, borderRadius: (w / 2) * scale })} />);
    }
  }
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: farWidth * scale, height: WORLD_H * scale }}>{items}</View>;
});

function Spikes({ sp, scale, color }) {
  const n = Math.round(sp.w / 16);
  return (
    <View style={[abs(scale, sp.x, sp.y, sp.w, sp.h), { flexDirection: 'row' }]}>
      {Array.from({ length: n }, (_, i) => (
        <View
          key={i}
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: 8 * scale,
            borderRightWidth: 8 * scale,
            borderBottomWidth: 16 * scale,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: color,
          }}
        />
      ))}
    </View>
  );
}

/** Seviyenin değişmeyen parçaları. memo sayesinde her karede yeniden çizilmez. */
export const LevelLayer = memo(function LevelLayer({ level, theme, scale }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      {level.solids.map((p, i) =>
        p.kind === 'ground' ? (
          <View key={`s${i}`} style={abs(scale, p.x, p.y, p.w, p.h, { backgroundColor: theme.ground })}>
            <View style={abs(scale, 0, 0, p.w, 12, { backgroundColor: theme.groundTop })} />
            <View style={abs(scale, 0, 12, p.w, 5, { backgroundColor: theme.groundDark })} />
          </View>
        ) : (
          <View key={`s${i}`} style={abs(scale, p.x, p.y, p.w, p.h, { backgroundColor: theme.block, borderColor: theme.blockDark, borderWidth: 3 * scale, borderRadius: 3 * scale })}>
            <View style={abs(scale, 4, 4, p.w - 14, 3, { backgroundColor: theme.blockDark, opacity: 0.5 })} />
          </View>
        )
      )}
      {level.ledges.map((p, i) => (
        <View key={`l${i}`} style={abs(scale, p.x, p.y, p.w, p.h, { backgroundColor: theme.ledge, borderRadius: 5 * scale, borderBottomWidth: 5 * scale, borderColor: theme.ledgeDark })} />
      ))}
      {level.spikes.map((sp, i) => (
        <Spikes key={`k${i}`} sp={sp} scale={scale} color={theme.spike} />
      ))}
    </View>
  );
});

export function Flag({ cp, reached, scale }) {
  return (
    <View pointerEvents="none" style={abs(scale, cp.x - 2, cp.y - 70, 34, 70)}>
      <View style={abs(scale, 0, 0, 4, 70, { backgroundColor: '#e9ecef' })} />
      <View style={abs(scale, 4, 2, 28, 18, { backgroundColor: reached ? '#2a9d8f' : '#adb5bd', borderTopRightRadius: 6 * scale, borderBottomRightRadius: 6 * scale })} />
    </View>
  );
}

export function Mover({ m, theme, scale }) {
  return (
    <View
      pointerEvents="none"
      style={abs(scale, m.x, m.y, m.w, m.h, {
        backgroundColor: theme.mover,
        borderRadius: 6 * scale,
        borderBottomWidth: 5 * scale,
        borderColor: 'rgba(0,0,0,0.25)',
      })}
    />
  );
}
