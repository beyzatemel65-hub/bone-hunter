// Oyun motoru: React'ten bağımsız, saf JavaScript.
// Ekran çizimi ile oyun mantığını ayırmak test etmeyi kolaylaştırır.
import {
  AIR_ACCEL, BIRD_H, BIRD_W, BONE_RADIUS, COYOTE_TIME, DOG_H, DOG_W, DOUBLE_JUMP_V, FALL_LIMIT,
  GRAVITY, GROUND_ACCEL, HIT_PENALTY, INVULN_TIME, JUMP_BUFFER, JUMP_CUT_V,
  JUMP_V, MAX_FALL, RUN_SPEED,
} from './constants.js';

const overlap = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Kuşun t anındaki konumu ve yönü. Hem oyun mantığı hem çizim kullanır. */
export function birdPos(b, t) {
  const span = b.range * 2;
  const p = (((t * b.speed + b.phase * b.range) % span) + span) % span;
  const forward = p < b.range;
  return {
    x: forward ? b.x + p : b.x + span - p,
    y: b.y + Math.sin(t * 3 + b.phase) * 8,
    dir: forward ? 1 : -1,
  };
}

export function createState(level) {
  return {
    t: 0,
    timeLeft: level.time,
    status: 'playing', // 'playing' | 'won' | 'lost'
    dog: {
      x: level.start.x,
      y: level.start.y - DOG_H,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      ground: null,
      coyote: 0,
      jumpBuffer: 0,
      jumpsLeft: 1,
      invuln: 0,
      runPhase: 0,
    },
    respawn: { ...level.start },
    checkpointIdx: -1,
    collected: level.bones.map(() => false),
    collectedCount: 0,
    movers: level.movers.map((m) => ({ ...m, prevX: m.x, prevY: m.y })),
    popups: [],
  };
}

function addPopup(s, x, y, text, color) {
  s.popups.push({ id: `${s.t}-${Math.random()}`, x, y, text, color, age: 0 });
}

function hurt(s) {
  const d = s.dog;
  d.x = s.respawn.x;
  d.y = s.respawn.y - DOG_H;
  d.vx = 0;
  d.vy = 0;
  d.onGround = false;
  d.ground = null;
  d.invuln = INVULN_TIME;
  s.timeLeft -= HIT_PENALTY;
  addPopup(s, d.x + DOG_W / 2, d.y - 10, `-${HIT_PENALTY} sn`, '#e63946');
}

/**
 * Oyunu dt saniye ilerletir.
 * input: { left, right, jumpHeld, jumpPressed }
 */
export function step(s, level, input, dt) {
  if (s.status !== 'playing') return;
  const d = s.dog;
  s.t += dt;
  s.timeLeft -= dt;

  // 1) Hareketli platformlar
  for (const m of s.movers) {
    m.prevX = m.x;
    m.prevY = m.y;
    const k = Math.sin((s.t / m.period) * Math.PI * 2 + m.phase);
    m.x = m.bx + m.dx * k;
    m.y = m.by + m.dy * k;
  }
  // Köpek hareketli platformun üstündeyse onunla birlikte taşınır
  if (d.onGround && d.ground && d.ground.moving) {
    d.x += d.ground.x - d.ground.prevX;
    d.y += d.ground.y - d.ground.prevY;
  }

  // 2) Yatay hareket
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) d.facing = dir;
  const target = dir * RUN_SPEED;
  const acc = (d.onGround ? GROUND_ACCEL : AIR_ACCEL) * dt;
  d.vx = d.vx < target ? Math.min(target, d.vx + acc) : Math.max(target, d.vx - acc);

  // 3) Zıplama (coyote time + jump buffer + çift zıplama)
  d.coyote = d.onGround ? COYOTE_TIME : Math.max(0, d.coyote - dt);
  d.jumpBuffer = input.jumpPressed ? JUMP_BUFFER : Math.max(0, d.jumpBuffer - dt);
  if (d.jumpBuffer > 0) {
    if (d.coyote > 0) {
      d.vy = -JUMP_V;
      d.coyote = 0;
      d.jumpBuffer = 0;
      d.jumpsLeft = 1;
      d.onGround = false;
      d.ground = null;
    } else if (d.jumpsLeft > 0) {
      d.vy = -DOUBLE_JUMP_V;
      d.jumpsLeft = 0;
      d.jumpBuffer = 0;
    }
  }
  if (!input.jumpHeld && d.vy < -JUMP_CUT_V) d.vy = -JUMP_CUT_V;

  d.vy = Math.min(MAX_FALL, d.vy + GRAVITY * dt);

  // 4) X ekseninde hareket ve katı bloklarla çarpışma
  d.x = clamp(d.x + d.vx * dt, 0, level.width - DOG_W);
  const box = { x: d.x, y: d.y, w: DOG_W, h: DOG_H };
  for (const p of level.solids) {
    if (overlap(box, p)) {
      d.x = box.x + DOG_W / 2 < p.x + p.w / 2 ? p.x - DOG_W : p.x + p.w;
      d.vx = 0;
      box.x = d.x;
    }
  }

  // 5) Y ekseninde hareket
  const prevBottom = d.y + DOG_H;
  d.y += d.vy * dt;
  box.y = d.y;
  d.onGround = false;
  d.ground = null;
  for (const p of level.solids) {
    if (overlap(box, p)) {
      if (d.vy > 0) {
        d.y = p.y - DOG_H;
        d.onGround = true;
        d.ground = p;
      } else {
        d.y = p.y + p.h;
      }
      d.vy = 0;
      box.y = d.y;
    }
  }
  // Tek yönlü platformlar: alttan geçilir, sadece yukarıdan inilir
  if (d.vy >= 0 && !d.onGround) {
    const platforms = level.ledges.concat(s.movers);
    for (const p of platforms) {
      const bottom = d.y + DOG_H;
      const top = Math.max(p.y, p.prevY ?? p.y);
      const hOverlap = d.x + DOG_W > p.x + 6 && d.x < p.x + p.w - 6;
      if (hOverlap && prevBottom <= top + 2 && bottom >= p.y) {
        d.y = p.y - DOG_H;
        d.vy = 0;
        d.onGround = true;
        d.ground = p;
        break;
      }
    }
  }
  if (d.onGround) d.jumpsLeft = 1;

  // 6) Tehlikeler
  if (d.invuln > 0) d.invuln -= dt;
  if (d.y > FALL_LIMIT) {
    hurt(s);
  } else if (d.invuln <= 0) {
    const hb = { x: d.x + 8, y: d.y + 8, w: DOG_W - 16, h: DOG_H - 8 };
    // Diken kutusu bilerek küçük tutuldu: sadece sivri uçlara gerçekten değince yanarsın
    let hit = level.spikes.some((sp) =>
      overlap(hb, { x: sp.x + 6, y: sp.y + 9, w: sp.w - 12, h: sp.h - 9 })
    );
    if (!hit) {
      hit = (level.birds || []).some((b) => {
        const p = birdPos(b, s.t);
        return overlap(hb, { x: p.x + 4, y: p.y + 3, w: BIRD_W - 8, h: BIRD_H - 6 });
      });
    }
    if (hit) hurt(s);
  }

  // 7) Kontrol noktaları
  for (let i = s.checkpointIdx + 1; i < level.checkpoints.length; i++) {
    const cp = level.checkpoints[i];
    if (d.x + DOG_W / 2 >= cp.x && d.onGround) {
      s.checkpointIdx = i;
      s.respawn = { x: cp.x, y: cp.y };
      addPopup(s, cp.x, cp.y - 90, 'Kontrol noktası!', '#2a9d8f');
    }
  }

  // 8) Kemikler
  const cx = d.x + DOG_W / 2;
  const cy = d.y + DOG_H / 2;
  level.bones.forEach((b, i) => {
    if (!s.collected[i] && Math.hypot(b.x - cx, b.y - cy) < BONE_RADIUS) {
      s.collected = s.collected.slice();
      s.collected[i] = true;
      s.collectedCount += 1;
      addPopup(s, b.x, b.y - 20, '+1', '#f4a261');
    }
  });

  // 9) Animasyon ve yazılar
  if (d.onGround && Math.abs(d.vx) > 20) d.runPhase += (dt * Math.abs(d.vx)) / 9;
  for (const p of s.popups) p.age += dt;
  s.popups = s.popups.filter((p) => p.age < 1);

  // 10) Kazanma / kaybetme
  if (s.collectedCount === level.bones.length) {
    s.status = 'won';
  } else if (s.timeLeft <= 0) {
    s.timeLeft = 0;
    s.status = 'lost';
  }
}

/** Kalan süreye göre 1-3 yıldız */
export function starsFor(level, timeLeft) {
  const ratio = timeLeft / level.time;
  if (ratio >= 0.4) return 3;
  if (ratio >= 0.2) return 2;
  return 1;
}
