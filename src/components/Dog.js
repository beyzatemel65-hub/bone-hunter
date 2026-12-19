import { View } from 'react-native';
import { DOG_H, DOG_W } from '../game/constants';

const BLACK = '#161616';
const DARK = '#000000';

/**
 * Siyah köpek. Tamamen View'larla çizilir, ekstra resim dosyası gerekmez.
 * İç koordinatlar 46x32 birimdir ve `scale` ile piksele çevrilir.
 */
export default function Dog({ x, y, scale, facing = 1, runPhase = 0, onGround = true, vy = 0, invuln = 0, t = 0, glow = false }) {
  const u = (n) => n * scale;
  const hidden = invuln > 0 && Math.floor(t * 12) % 2 === 0;
  const swing = onGround ? Math.sin(runPhase) * 4 : 0;
  const airLeg = onGround ? 0 : 3;
  const tilt = onGround ? 0 : Math.max(-14, Math.min(14, vy / 45));
  const tailWag = Math.sin(t * 14) * 12;

  const part = (left, top, width, height, extra) => ({
    position: 'absolute',
    left: u(left),
    top: u(top),
    width: u(width),
    height: u(height),
    backgroundColor: BLACK,
    ...extra,
  });

  const leg = (left, offset) => (
    <View style={part(left + offset, 21 - airLeg / 2, 5, 11 - airLeg, { borderRadius: u(2.5) })} />
  );

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: u(x),
        top: u(y),
        width: u(DOG_W),
        height: u(DOG_H),
        opacity: hidden ? 0.25 : 1,
        transform: [{ scaleX: facing }, { rotate: `${tilt * facing}deg` }],
      }}
    >
      {glow && (
        <View style={part(-6, -6, 58, 44, { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: u(22) })} />
      )}
      {/* kuyruk */}
      <View style={part(0, 5, 12, 4, { borderRadius: u(2), transform: [{ rotate: `${-35 + tailWag}deg` }] })} />
      {/* arka bacaklar (daha koyu) */}
      {leg(9, -swing)}
      {leg(28, swing)}
      {/* gövde */}
      <View style={part(6, 8, 30, 16, { borderRadius: u(8) })} />
      {/* ön bacaklar */}
      {leg(14, swing)}
      {leg(33, -swing)}
      {/* kafa */}
      <View style={part(28, 0, 17, 16, { borderRadius: u(7) })} />
      {/* burun */}
      <View style={part(39, 7, 9, 7, { borderRadius: u(3.5), backgroundColor: '#262626' })} />
      <View style={part(45, 7, 4, 3.5, { borderRadius: u(2), backgroundColor: DARK })} />
      {/* kulak */}
      <View style={part(29, -3, 7, 12, { borderRadius: u(3.5), backgroundColor: DARK, transform: [{ rotate: '-18deg' }] })} />
      {/* göz */}
      <View style={part(37, 3.5, 4.5, 4.5, { borderRadius: u(2.25), backgroundColor: '#ffffff' })} />
      <View style={part(39, 4.5, 2.5, 2.5, { borderRadius: u(1.25), backgroundColor: DARK })} />
      {/* tasma */}
      <View style={part(29, 12, 4, 9, { borderRadius: u(1.5), backgroundColor: '#e63946' })} />
      <View style={part(30, 18, 3, 3, { borderRadius: u(1.5), backgroundColor: '#ffd166' })} />
    </View>
  );
}
