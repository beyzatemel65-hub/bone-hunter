import { View } from 'react-native';

const FILL = '#f7f0dc';
const EDGE = '#c9b27c';

/** Kemik. (cx, cy) merkez noktasıdır, `size` birim cinsinden genişliktir. */
export default function Bone({ cx, cy, scale, size = 28, rotate = 0 }) {
  const u = (n) => n * scale;
  const w = size;
  const h = size * 0.36;
  const r = h * 0.62;
  const knob = (left, top) => (
    <View
      style={{
        position: 'absolute',
        left: u(left),
        top: u(top),
        width: u(r * 2),
        height: u(r * 2),
        borderRadius: u(r),
        backgroundColor: FILL,
        borderWidth: Math.max(1, u(1)),
        borderColor: EDGE,
      }}
    />
  );
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: u(cx - w / 2),
        top: u(cy - h / 2 - r / 2),
        width: u(w),
        height: u(h + r),
        transform: [{ rotate: `${rotate}deg` }],
      }}
    >
      {knob(-r * 0.4, -r * 0.1)}
      {knob(-r * 0.4, h + r - r * 1.9)}
      {knob(w - r * 1.6, -r * 0.1)}
      {knob(w - r * 1.6, h + r - r * 1.9)}
      <View
        style={{
          position: 'absolute',
          left: u(r * 0.6),
          top: u(r / 2),
          width: u(w - r * 1.2),
          height: u(h),
          borderRadius: u(h / 2),
          backgroundColor: FILL,
          borderTopWidth: Math.max(1, u(1)),
          borderBottomWidth: Math.max(1, u(1)),
          borderColor: EDGE,
        }}
      />
    </View>
  );
}
