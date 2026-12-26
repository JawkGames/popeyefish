import { level } from './levels.js';
import { C } from './config.js';
export const surface = 210;
export const weights = [2, 3, 5, 6, 9, 12, 20, 0, 0, 0, 0, 0];
export const widths = [61, 75, 61, 62, 93, 112, 80, 53, 145, 145, 57, 49, 54];
const dt = C.step,
  rand = Math.random;
export const clamp = (x, l, h) => Math.max(l, Math.min(h, x));
const near = (a, b, w, h) =>
  ((a.x - b.x) / w) ** 2 + ((a.y - b.y) / h) ** 2 <= 1;
function hook(ai) {
  const x = ai ? 940 : 340;
  return {
    ai,
    x,
    y: surface + 14,
    tx: x,
    ty: surface + 14,
    kg: 0,
    wait: ai ? 1 : 0,
    active: false,
    catch: null,
    pose: 'idle',
    mood: 0,
    stun: 0,
  };
}
export class Race {
  constructor(n, score = 0, extra = 0, emit = () => {}) {
    let l = (this.l = level(n));
    this.emit = emit;
    this.startScore = this.score = score;
    this.time = l.time + extra;
    this.age = this.power = this.bonus = this.reelSound = 0;
    this.result = '';
    this.player = hook(false);
    this.rival = hook(true);
    this.fish = [];
    l.rows.forEach(({ size, speed }, row) => {
      for (let j = 0; j < size; j++) {
        let y = 304 + row * 68;
        this.fish.push({
          id: row,
          row,
          x: ((j + 0.24 + rand() * 0.54) * 1280) / size,
          y,
          base: y,
          v: speed * (row % 2 ? -1 : 1),
          sleep: 0,
        });
      }
    });
    this.sharks = Array.from({ length: l.count }, (_, i) => ({
      x: i ? 1040 : 85,
      y: 251 + i * 42,
      v: (i ? -1 : 1) * l.patrol,
      bite: 0,
      turn: 3 + rand() * 4,
    }));
    for (let id of [6, 12, 7, 10, 11])
      this.fish.push({
        id,
        sleep: id === 12 ? 6 : id === 6 ? 11 : 2 + rand() * 4,
        special: true,
      });
  }
  aim(x, y) {
    let h = this.player;
    if (h.catch || h.wait > 0) return;
    if (!h.active) {
      this.emit('cast', h);
      this.mood(h, 'cast', 0.45);
    }
    h.active = true;
    h.tx = clamp(x, 18, 1262);
    h.ty = clamp(y, 220, 695);
  }
  mood(h, pose, duration) {
    h.pose = pose;
    h.mood = duration;
  }
  spawn(f) {
    const l = this.l;
    if (f.special) {
      let chance =
        f.id === 7 ? l.jelly : f.id >= 10 && f.id < 12 ? l.junk : 100;
      if (rand() * 100 >= chance) {
        f.sleep = 3;
        return;
      }
      f.base = 330 + rand() * 310;
      f.v =
        (rand() < 0.5 ? -1 : 1) * (f.id === 6 ? 175 : f.id === 12 ? 83 : 46);
    }
    f.x = f.v > 0 ? -60 : 1340;
    f.y = f.base;
    f.sleep = 0;
  }
  step(reel = false) {
    if (this.result) return;
    this.age += dt;
    this.time -= dt;
    this.power = Math.max(0, this.power - dt);
    this.reelSound -= dt;
    if (this.time <= 0) {
      this.time = 0;
      this.end(false);
      return;
    }
    for (let f of this.fish) {
      if (f.sleep > 0) {
        if ((f.sleep -= dt) <= 0) this.spawn(f);
        continue;
      }
      f.x += f.v * dt;
      f.y =
        f.base + Math.sin(this.age * 2 + f.x * 0.012) * (f.special ? 20 : 7);
      if (f.x > 1350 || f.x < -70) {
        if (f.special) f.sleep = f.id === 6 ? 17 : 5;
        else this.spawn(f);
      }
    }
    for (let s of this.sharks) {
      s.bite -= dt;
      if (this.power > 0) {
        s.v = Math.sign(s.x - this.player.x || 1) * this.l.patrol;
        s.x = clamp(s.x + Math.sign(s.v) * 540 * dt, -130, 1410);
        continue;
      }
      if (this.l.n >= 8 && (s.turn -= dt) <= 0) {
        s.v *= -1;
        s.turn = 3 + rand() * 4;
      }
      if (s.x < 60) s.v = Math.abs(s.v);
      if (s.x > 1220) s.v = -Math.abs(s.v);
      s.x += s.v * dt;
    }
    this.move(this.player, reel);
    if (!this.result) this.move(this.rival, true);
  }
  target(h) {
    const pool = this.fish.filter(
      (f) => !f.sleep && f.id <= 6 && f.x > 120 && f.x < 1160,
    );
    if (!pool.length) return;
    let f = pool[Math.floor(rand() * pool.length)];
    h.target = f;
    h.offset = rand() * 100 < this.l.accuracy ? 0 : 105;
    h.active = true;
    h.timeout = 3.6;
    this.mood(h, 'cast', 0.36);
  }
  reset(h) {
    h.x = h.tx = h.ai ? 940 : 340;
    h.y = h.ty = surface + 14;
    h.catch = h.target = null;
    h.active = false;
    h.wait = h.ai ? Math.max(0.42, 2.8 - this.l.speed * 0.009) : 0.22;
  }
  lost(h, event) {
    this.emit(event, h);
    this.reset(h);
    this.mood(h, 'sad', 1);
    if (event === 'sting') h.wait = h.stun = 0.85;
  }
  move(h, reel) {
    h.mood -= dt;
    h.stun -= dt;
    if ((h.wait -= dt) > 0) return;
    let l = this.l;
    if (h.ai && !h.active && !h.catch) this.target(h);
    if (!h.active) return;
    if (!h.catch) {
      if (h.ai) {
        if (h.target.sleep > 0 || (h.timeout -= dt) < 0) {
          this.reset(h);
          return;
        }
        h.tx = h.target.x + h.offset;
        h.ty = h.target.y;
      }
      let dx = h.tx - h.x,
        dy = h.ty - h.y;
      let k = Math.min(
        8 * dt,
        ((h.ai ? l.speed : 525) * dt) / (Math.hypot(dx, dy) || 1),
      );
      let old = h.y;
      h.x += dx * k;
      h.y += dy * k;
      if (old < 238 && h.y >= 238 && !h.ai) this.emit('pop', h);
    } else {
      let fast = !h.ai && this.power > 0;
      const speed = fast ? 840 : h.ai ? l.speed * 1.17 : reel ? 392 : 105;
      h.y -= (speed * dt) / (1 + h.catch.kg * 0.061);
      h.x = h.anchor + Math.sin(this.age * 10) * 12;
      if (!h.ai && reel && this.reelSound <= 0) {
        this.emit('reel', h);
        this.reelSound = 0.2;
      }
      if (!this.power && h.catch.kg)
        for (let s of this.sharks) {
          if (near(s, h, 85, 36)) {
            s.bite = 0.48;
            this.lost(h, 'crash');
            return;
          }
        }
      if (h.y <= surface) {
        h.kg += h.catch.kg;
        if (!h.ai) this.score += 100 * h.catch.kg;
        this.emit('land', h);
        this.mood(h, h.catch.kg ? 'joy' : 'sad', 0.78);
        this.reset(h);
        if (h.kg >= l.goal) this.end(!h.ai);
        return;
      }
    }
    for (let f of this.fish) {
      if (
        f.sleep > 0 ||
        f.x < 0 ||
        f.x > 1280 ||
        !near(h, f, widths[f.id] * 0.45, 22)
      )
        continue;
      if (f.id === 7) {
        this.lost(h, 'sting');
        return;
      }
      if (h.catch) continue;
      if (f.id === 12) {
        if (!h.ai) {
          f.sleep = 16;
          this.power = 6;
          this.emit('pickup', h);
        }
        continue;
      }
      h.catch = { id: f.id, kg: weights[f.id] };
      h.anchor = h.x;
      f.sleep = f.special ? 14 : 1.8;
      this.emit('shot', h);
      break;
    }
  }
  end(win) {
    this.result = win ? 'win' : 'lose';
    if (win)
      this.bonus =
        Math.floor(this.time) * 10 + (this.player.kg - this.rival.kg) * 25;
  }
  revive() {
    this.result = '';
    this.time += 30;
    if (this.rival.kg >= this.l.goal) {
      this.rival.kg = Math.max(0, this.l.goal - 15);
      this.rival.wait = 6;
    }
  }
}
