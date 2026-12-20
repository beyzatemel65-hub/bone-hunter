import { View } from 'react-native';
import { BIRD_H, BIRD_W } from '../game/constants';

/** Kanat çırpan kuş. Çizim 34x20 birimlik bir ızgarada yapılıp BIRD_W boyutuna büyütülür. */
export default function Bird({ x, y, dir = 1, t = 0, scale, color = '#e76f51' }) {
  const u = (n) => n * scale * (BIRD_W / 34); // çizim 34 birimlik, gerçek boyuta ölçeklenir
  const flap = Math.sin(t * 18);
  const part = (left, top, width, height, extra) => ({
    position: 'absolute',
    left: u(left),
    top: u(top),
    width: u(width),
    height: u(height),
    ...extra,
  });
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x * scale,
        top: y * scale,
        width: BIRD_W * scale,
        height: BIRD_H * scale,
        transform: [{ scaleX: dir }],
      }}
    >
      {/* kuyruk */}
      <View style={part(0, 7, 9, 6, { backgroundColor: color, borderRadius: u(2), transform: [{ rotate: '15deg' }] })} />
      {/* gövde */}
      <View style={part(5, 6, 22, 12, { backgroundColor: color, borderRadius: u(6) })} />
      {/* kafa */}
      <View style={part(20, 3, 11, 11, { backgroundColor: color, borderRadius: u(5.5) })} />
      {/* gaga */}
      <View style={part(29, 7, 6, 4, { backgroundColor: '#ffb703', borderTopRightRadius: u(3), borderBottomRightRadius: u(3) })} />
      {/* göz */}
      <View style={part(25, 5, 3.5, 3.5, { backgroundColor: '#fff', borderRadius: u(1.75) })} />
      <View style={part(26.3, 6, 1.8, 1.8, { backgroundColor: '#000', borderRadius: u(0.9) })} />
      {/* kanat */}
      <View
        style={part(9, flap > 0 ? -1 : 9, 13, 8, {
          backgroundColor: 'rgba(0,0,0,0.28)',
          borderRadius: u(4),
          transform: [{ scaleY: 0.4 + Math.abs(flap) * 0.6 }],
        })}
      />
    </View>
  );
}
