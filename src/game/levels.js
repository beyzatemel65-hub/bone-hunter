// Bölüm tasarımları. Koordinatlar dünya birimidir (y aşağı doğru artar,
// ekran yüksekliği 400 birim). Zemin üst yüzeyi genelde y = 340'tır.

const GROUND_Y = 340;

const ground = (x, w, y = GROUND_Y) => ({ x, y, w, h: 600 - y, kind: 'ground' });
const block = (x, y, w, h) => ({ x, y, w, h, kind: 'block' });
const ledge = (x, y, w) => ({ x, y, w, h: 18 });
const spikes = (x, n, y = GROUND_Y) => ({ x, y: y - 16, w: n * 16, h: 16 });
const mover = (x, y, w, dx, dy, period, phase = 0) => ({
  bx: x, by: y, x, y, w, h: 18, dx, dy, period, phase, moving: true,
});
const bone = (x, y) => ({ x, y });
const checkpoint = (x, y = GROUND_Y) => ({ x, y });
// Kuş: x ile x + range arasında speed hızıyla gidip gelir, hafifçe süzülür
const bird = (x, y, range, speed, phase = 0) => ({ x, y, range, speed, phase });

export const LEVELS = [
  {
    id: 'park',
    name: 'Park',
    subtitle: 'Isınma turu',
    theme: 'park',
    time: 45,
    width: 3220,
    start: { x: 60, y: GROUND_Y },
    solids: [
      ground(0, 720),
      ground(840, 560),
      ground(1500, 820),
      ground(2420, 800),
      block(1560, 300, 60, 40),
    ],
    ledges: [
      ledge(260, 250, 150),
      ledge(480, 170, 130),
      ledge(1000, 250, 150),
      ledge(1200, 170, 130),
      ledge(1700, 250, 130),
      ledge(1900, 175, 130),
      ledge(2650, 240, 160),
      ledge(2860, 160, 130),
    ],
    movers: [],
    spikes: [spikes(2170, 4)],
    birds: [bird(2450, 215, 150, 60)],
    checkpoints: [checkpoint(1520), checkpoint(2440)],
    bones: [
      bone(330, 215),
      bone(545, 135),
      bone(780, 270),
      bone(1265, 135),
      bone(1590, 265),
      bone(1965, 140),
      bone(2202, 245),
      bone(2925, 125),
    ],
  },
  {
    id: 'city',
    name: 'Şehir',
    subtitle: 'Hareketli platformlar',
    theme: 'city',
    time: 55,
    width: 3250,
    start: { x: 60, y: GROUND_Y },
    solids: [
      ground(0, 600),
      ground(760, 400),
      ground(1400, 500),
      ground(2100, 300, 300),
      ground(2550, 700),
      block(2250, 240, 40, 60),
    ],
    ledges: [
      ledge(220, 250, 120),
      ledge(400, 180, 110),
      ledge(1000, 170, 120),
      ledge(1470, 240, 100),
      ledge(1720, 160, 110),
      ledge(1900, 240, 90),
    ],
    movers: [
      mover(1190, 300, 90, 60, 0, 3),
      mover(2850, 250, 90, 0, -80, 4),
    ],
    spikes: [spikes(900, 3), spikes(1600, 4), spikes(2700, 5)],
    birds: [bird(780, 220, 190, 70), bird(3000, 215, 190, 80, 1)],
    checkpoints: [checkpoint(780), checkpoint(1420), checkpoint(2570)],
    bones: [
      bone(280, 215),
      bone(455, 145),
      bone(924, 245),
      bone(1060, 135),
      bone(1235, 250),
      bone(1632, 245),
      bone(1775, 125),
      bone(2270, 205),
      bone(2895, 135),
      bone(3150, 300),
    ],
  },
  {
    id: 'night',
    name: 'Gece Parkuru',
    subtitle: 'Zorlu final',
    theme: 'night',
    time: 60,
    width: 3420,
    start: { x: 60, y: GROUND_Y },
    solids: [
      ground(0, 400),
      ground(560, 200),
      ground(930, 170),
      ground(1100, 600),
      ground(1700, 500),
      block(1850, 260, 60, 80),
      block(1950, 180, 60, 160),
      block(2050, 100, 60, 240),
      ground(2820, 600),
    ],
    ledges: [
      ledge(1180, 240, 90),
      ledge(1350, 200, 80),
      ledge(3000, 230, 100),
    ],
    movers: [
      mover(2260, 280, 80, 50, 0, 2.5),
      mover(2460, 220, 80, 0, 60, 3),
      mover(2640, 280, 80, 50, 0, 2.2, 1.5),
    ],
    spikes: [
      spikes(1200, 7),
      spikes(1490, 4),
      spikes(2950, 4),
      spikes(3150, 4),
    ],
    birds: [bird(150, 220, 200, 70), bird(3220, 200, 170, 90, 2)],
    checkpoints: [checkpoint(570), checkpoint(1720), checkpoint(2840)],
    bones: [
      bone(480, 260),
      bone(845, 240),
      bone(1225, 205),
      bone(1290, 250),
      bone(1390, 165),
      bone(1522, 245),
      bone(2080, 65),
      bone(2300, 230),
      bone(2500, 125),
      bone(2982, 245),
      bone(3050, 195),
      bone(3182, 245),
    ],
  },
];
