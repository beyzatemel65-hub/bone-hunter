// Oyun motoru testleri. Çalıştırmak için: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DOG_H, HIT_PENALTY } from '../src/game/constants.js';
import { birdPos, createState, starsFor, step } from '../src/game/engine.js';
import { LEVELS } from '../src/game/levels.js';

const DT = 1 / 120;
const run = (s, level, input, seconds) => {
  for (let i = 0; i < Math.round(seconds / DT); i++) step(s, level, input, DT);
};

test('köpek yere iner ve zıplayabilir', () => {
  const L = LEVELS[0];
  const s = createState(L);
  run(s, L, {}, 0.5);
  assert.equal(s.dog.onGround, true);
  const groundY = s.dog.y;
  step(s, L, { jumpPressed: true, jumpHeld: true }, DT);
  let top = groundY;
  for (let i = 0; i < 120; i++) {
    step(s, L, { jumpHeld: true }, DT);
    top = Math.min(top, s.dog.y);
  }
  const height = groundY - top;
  assert.ok(height > 100 && height < 140, `zıplama yüksekliği ${height}`);
});

test('çift zıplama daha yükseğe çıkarır', () => {
  const L = LEVELS[0];
  const s = createState(L);
  run(s, L, {}, 0.5);
  const groundY = s.dog.y;
  step(s, L, { jumpPressed: true, jumpHeld: true }, DT);
  let top = groundY;
  for (let i = 0; i < 200; i++) {
    step(s, L, { jumpHeld: true, jumpPressed: i === 40 }, DT);
    top = Math.min(top, s.dog.y);
  }
  assert.ok(groundY - top > 170);
});

test('boşluğa düşmek köpeği geri getirir ve süre cezası verir', () => {
  const L = LEVELS[0];
  const s = createState(L);
  run(s, L, { right: true }, 4); // zıplamadan koşar, ilk boşluğa düşer
  assert.ok(s.timeLeft < L.time - 4 - HIT_PENALTY + 0.1);
  assert.ok(s.dog.x < 720, 'köpek başlangıç noktasına dönmeli');
});

test('süre bitince oyun kaybedilir', () => {
  const L = LEVELS[0];
  const s = createState(L);
  run(s, L, {}, L.time + 1);
  assert.equal(s.status, 'lost');
});

test('kemik toplanınca sayaç artar', () => {
  const L = LEVELS[0];
  const s = createState(L);
  const b = L.bones[0];
  s.dog.x = b.x - 23;
  s.dog.y = b.y - DOG_H / 2;
  step(s, L, {}, DT);
  assert.equal(s.collectedCount, 1);
  assert.equal(s.collected[0], true);
});

test('kuşa çarpmak süre cezası verir', () => {
  const L = LEVELS[0];
  const s = createState(L);
  run(s, L, {}, 0.5);
  const b = L.birds[0];
  const p = birdPos(b, s.t + DT);
  s.dog.x = p.x;
  s.dog.y = p.y - 5;
  const before = s.timeLeft;
  step(s, L, {}, DT);
  assert.ok(s.timeLeft < before - HIT_PENALTY + 0.01);
});

test('kuş kendi alanında gidip gelir', () => {
  const b = { x: 100, y: 200, range: 150, speed: 60, phase: 0 };
  for (let t = 0; t < 20; t += 0.1) {
    const p = birdPos(b, t);
    assert.ok(p.x >= 100 && p.x <= 250);
  }
});

test('yıldızlar kalan süreye göre verilir', () => {
  const L = LEVELS[0];
  assert.equal(starsFor(L, L.time * 0.5), 3);
  assert.equal(starsFor(L, L.time * 0.3), 2);
  assert.equal(starsFor(L, 1), 1);
});

test('kemikler blokların ya da dikenlerin içinde değil', () => {
  for (const L of LEVELS) {
    for (const b of L.bones) {
      const inside = [...L.solids, ...L.spikes].some(
        (p) => b.x > p.x && b.x < p.x + p.w && b.y > p.y && b.y < p.y + p.h
      );
      assert.equal(inside, false, `${L.name}: (${b.x}, ${b.y})`);
    }
  }
});

// Her bölümün bitirilebildiğini kanıtlamak için basit bir "ışın araması" botu.
// Bot her 0.2 saniyede 6 hamleden birini seçer ve en umut verici durumları tutar.
function cloneState(s) {
  const c = structuredClone({ ...s, dog: { ...s.dog, ground: null } });
  const g = s.dog.ground;
  if (g) c.dog.ground = g.moving ? c.movers[s.movers.indexOf(g)] : g;
  return c;
}

function solve(L) {
  const actions = [];
  for (const d of [-1, 0, 1]) for (const j of [0, 1]) actions.push({ d, j });
  let beam = [createState(L)];
  for (let depth = 0; depth < 400; depth++) {
    const cand = [];
    for (const base of beam) {
      for (const a of actions) {
        const s = cloneState(base);
        for (let k = 0; k < 24; k++) {
          step(s, L, { left: a.d < 0, right: a.d > 0, jumpHeld: !!a.j, jumpPressed: !!a.j && k === 0 }, DT);
        }
        if (s.status === 'won') return s;
        if (s.status === 'lost') continue;
        const cx = s.dog.x + 23;
        const cy = s.dog.y + 16;
        let near = 1e9;
        L.bones.forEach((b, i) => {
          if (!s.collected[i]) near = Math.min(near, Math.abs(b.x - cx) + Math.abs(b.y - cy) * 0.5);
        });
        cand.push({ s, score: s.collectedCount * 5000 - near + s.timeLeft * 30 });
      }
    }
    cand.sort((a, b) => b.score - a.score);
    const seen = new Set();
    beam = [];
    for (const { s } of cand) {
      const key = `${Math.round(s.dog.x / 12)},${Math.round(s.dog.y / 12)},${s.collected.map(Number).join('')}`;
      if (seen.has(key)) continue;
      seen.add(key);
      beam.push(s);
      if (beam.length >= 120) break;
    }
  }
  return null;
}

for (const L of LEVELS) {
  test(`"${L.name}" bölümü bitirilebilir`, () => {
    const result = solve(L);
    assert.ok(result, 'bot bölümü bitiremedi');
    assert.equal(result.collectedCount, L.bones.length);
  });
}
