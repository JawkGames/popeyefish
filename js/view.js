import { widths, surface, clamp } from './race.js';
const { sin, cos, PI } = Math;
export class View {
  constructor(ctx, image, frames) {
    this.c = ctx;
    this.image = image;
    this.frames = frames;
    this.effects = Array.from({ length: 72 }, () => ({ life: 0 }));
    this.bubbles = Array.from({ length: 54 }, () => ({
      x: Math.random() * 1280,
      y: Math.random() * 510,
      size: 4 + Math.random() * 12,
    }));
  }
  sprite(id, x, y, w, angle = 0, flip = false, height = 0) {
    const c = this.c,
      [sx, sy, sw, sh] = this.frames[id],
      h = height || (w * sh) / sw;
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    if (flip) c.scale(-1, 1);
    c.drawImage(this.image, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    c.restore();
  }
  line(x, y, m, n, a, b, color, width) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(m, n, a, b);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  box(x, y, w, h, color, stroke = '', rad = 16) {
    const c = this.c;
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, rad);
    c.fillStyle = color;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 3;
      c.stroke();
    }
  }
  text(str, x, y, size = 26, color = 'white', max = 1250) {
    let c = this.c;
    c.font = size + 'px Lilita, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.strokeStyle = '#052041';
    c.lineWidth = Math.min(7, size * 0.16);
    c.strokeText(str, x, y, max);
    c.fillStyle = color;
    c.fillText(str, x, y, max);
  }
  effect(type, h) {
    const add = (kind, x, y, vx, vy, duration, label) => {
      let e = this.effects.find((e) => e.life <= 0);
      if (e)
        Object.assign(e, {
          kind,
          x,
          y,
          vx,
          vy,
          life: duration,
          duration,
          label,
        });
    };
    if (type === 'land') {
      add('kg', h.ai ? 936 : 344, 168, 0, -56, 1.3, '+' + h.catch.kg + ' kg');
      add(
        'catch',
        h.x,
        h.y,
        ((h.ai ? 1080 : 200) - h.x) / 0.38,
        0,
        0.38,
        h.catch.id,
      );
    }
    if (type === 'pickup') add('kg', h.x, h.y, 0, -80, 1, '⚡ 6 s');
    if (type === 'land' || type === 'pop')
      add('splash', h.x, surface, 0, -24, 0.38);
    if (['shot', 'land', 'sting', 'crash', 'pickup'].includes(type))
      for (let i = 0; i < (this.low ? 4 : 12); i++)
        add(
          'spark',
          h.x,
          h.y,
          Math.random() * 260 - 130,
          -Math.random() * 200,
          0.56,
          type,
        );
  }
  background(r) {
    const c = this.c,
      t = r.age,
      sky = (r.l.n - 1) % 4;
    this.sprite('sky' + sky, 640, 105, 1280, 0, false, 212);
    this.box(654, 139, 94, 94, sky === 3 ? '#ebffff' : '#fff2ae', '', 48);
    if (sky === 3)
      for (let i = 0; i < 45; i++)
        this.box((i * 191) % 1280, (i * 133) % 170, 2, 2, 'white');
    for (let j = 0; j < 4; j++) {
      let x = ((j * 350 + t * 8) % 1540) - 130,
        y = 92 + (j % 2) * 35;
      this.box(x, y, 174, 24, '#ffffff54');
      this.box(x - 18, y - 12, 80, 33, '#ffffff54');
    }
    this.sprite('coast', 640, surface - 143, 1280, 0, false, 286);
    if (sky === 3) {
      this.box(743, 176, 19, 68, '#fff0c9');
      this.box(743, 168, 20, 12, '#d53d2b');
      this.box(743, 144, 26, 18, '#ffdf70', '#45263f');
      this.box(743, 130, 29, 8, '#cc4a2e');
      c.fillStyle = '#ffef9377';
      c.beginPath();
      c.moveTo(743, 146);
      c.lineTo(328, 99 + sin(t) * 32);
      c.lineTo(315, 153 + sin(t) * 32);
      c.fill();
    }
    for (let j = 0; j < 5; j++) {
      let x = (j * 157 + t * 32) % 1300,
        y = 90 + sin(j * 13 + t) * 17;
      for (let d of [-1, 1])
        this.line(
          x,
          y,
          x + d * 6,
          y - 9,
          x + d * 15,
          y + sin(t * 5 + j) * 5,
          '#173a58',
          2,
        );
    }
    this.sprite('water' + sky, 640, 465, 1280, 0, false, 510);
    if (!this.low)
      for (let i = 0; i < 9; i++) {
        let x = i * 181 + sin(t * 0.6 + i) * 38;
        c.fillStyle = '#c3ffff12';
        c.beginPath();
        c.moveTo(x, 210);
        c.lineTo(x + 42, 210);
        c.lineTo(x - 126, 720);
        c.lineTo(x - 300, 720);
        c.fill();
      }
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      c.moveTo(0, 216);
      for (let i = 0; i <= 1290; i += 10)
        c.lineTo(i, 211 + sin(i * 0.042 + t * 3 + j) * 4 + j * 6);
      c.strokeStyle = j ? '#66ffff99' : '#e3ffff';
      c.lineWidth = j ? 3 : 6;
      c.stroke();
    }
    for (let i = 0; i < 6; i++) {
      this.box(
        640,
        304 + i * 68,
        1280,
        66,
        i % 2 ? '#00134714' : '#57eced09',
        '',
        0,
      );
    }
    for (let i = 0; i < (this.low ? 9 : 20); i++) {
      let x = (i * 237) % 1320;
      for (let j = -2; j <= 2; j++)
        this.line(
          x,
          734,
          x + j * 17 - sin(t + i) * 11,
          696,
          x + j * 16 + sin(t + i) * 14,
          670 + cos(i * 54 + j) * 32,
          j % 2 ? '#07677a' : '#094661',
          10,
        );
    }
    c.globalAlpha = 0.58;
    for (let i = 0; i < (this.low ? 14 : 54); i++) {
      let b = this.bubbles[i];
      this.sprite(
        'bubble',
        b.x + sin(t + i) * 12,
        720 - ((b.y + t * (14 + b.size)) % 500),
        b.size,
      );
    }
    c.globalAlpha = 1;
  }
  boat(h, r) {
    let t = r.age,
      d = h.ai ? -1 : 1,
      x = h.ai ? 1080 : 200,
      y = 190 + sin(t * 2 + d) * 3;
    let pose = r.result
      ? (r.result === 'win') !== h.ai
        ? 'joy'
        : 'sad'
      : h.mood > 0
        ? h.pose
        : h.catch
          ? 'pull'
          : 'idle';
    let flex = !h.ai && r.power > 0 && !r.result;
    let id = h.ai
      ? { joy: 'c2', sad: 'c3', pull: 'c1' }[pose] || 'c0'
      : flex
        ? 'flex'
        : { cast: 'cast', joy: 'cheer', sad: 'p4' }[pose] || 'p0';
    let tilt =
      pose === 'cast'
        ? 0.33 * sin(h.mood * 7)
        : pose === 'pull'
          ? -0.24 + 0.06 * sin(t * 17)
          : 0;
    let tip = x + d * (151 + tilt * 60),
      top = Math.max(79, y - 99 + tilt * 100);
    let hx = h.x + (h.stun > 0 ? sin(t * 80) * 13 : 0),
      hy = h.y;
    let color = h.ai ? '#ffb58a' : '#ffffc4';
    this.line(
      tip,
      top,
      (tip + hx) / 2 + 18 * sin(t * 3 + d),
      hy - 50,
      hx,
      hy,
      '#05264099',
      4,
    );
    this.line(
      tip,
      top,
      (tip + hx) / 2 + 18 * sin(t * 3 + d),
      hy - 50,
      hx,
      hy,
      color,
      2,
    );
    for (let w of [9, 4])
      this.line(
        x + 20 * d,
        y - 12,
        x + 89 * d,
        top - 15,
        tip,
        top,
        w === 9 ? '#182239' : '#ffa931',
        w,
      );
    this.sprite(
      id,
      x,
      y - 61,
      flex ? 134 : id === 'cast' ? 95 : pose === 'pull' ? 115 : 101,
      tilt * d,
    );
    this.box(x + d * 45, y - 34, 24, 24, '#ffb21f', '#321a25', 12);
    this.box(x + d * 45, y - 34, 10, 10, '#7b3821', '', 5);
    if (!h.ai && pose === 'idle' && !flex)
      for (let i = 0; i < 3; i++) {
        let k = (t * 30 + i * 14) % 42;
        this.box(
          x + 23 + k * 0.38,
          y - 78 - k,
          6 + k * 0.28,
          6 + k * 0.28,
          '#ffffff99',
        );
      }
    this.sprite(h.ai ? 'f14' : 'f13', x, y, 181, 0.025 * sin(t * 2 + d));
    if (h.catch)
      this.sprite(
        'f' + h.catch.id,
        hx,
        hy,
        widths[h.catch.id],
        sin(t * 15) * 0.3,
        h.ai,
      );
    else {
      this.line(hx, hy - 5, hx, hy + 27, hx - 14 * d, hy + 4, '#08243a', 8);
      this.line(hx, hy - 5, hx, hy + 27, hx - 14 * d, hy + 4, color, 4);
      this.box(hx, hy - 5, 13, 15, h.ai ? '#ff623c' : '#ffdd35', '#172436', 8);
    }
  }
  race(r, delta) {
    this.background(r);
    const c = this.c,
      t = r.age;
    for (let f of r.fish) {
      if (f.sleep > 0) continue;
      if (f.id === 6 || f.id === 12)
        this.box(f.x, f.y, 88, 88, '#ffde4844', '#ffff9f', 44);
      this.sprite(
        'f' + f.id,
        f.x,
        f.y,
        widths[f.id] * (1 + 0.035 * sin(t * 9 + f.x)),
        0.05 * sin(t * 6 + f.id),
        f.v < 0,
      );
    }
    for (let s of r.sharks)
      this.sprite(
        s.bite > 0 ? 'f9' : 'f8',
        s.x,
        s.y,
        134,
        sin(t * 5) * 0.04,
        s.v < 0,
      );
    this.boat(r.rival, r);
    this.boat(r.player, r);
    for (let e of this.effects) {
      if (e.life <= 0) continue;
      e.x += e.vx * delta;
      e.y += e.vy * delta;
      e.life -= delta;
      let k = clamp(e.life / e.duration, 0, 1);
      c.globalAlpha = Math.min(1, k * 3);
      if (e.kind === 'kg') this.text(e.label, e.x, e.y, 40, '#ffe355');
      if (e.kind === 'catch')
        this.sprite('f' + e.label, e.x, e.y - 98 * sin(PI * k), 72, k * PI);
      if (e.kind === 'splash') this.sprite('f15', e.x, e.y, 130 - 70 * k);
      if (e.kind === 'spark') {
        e.vy += 480 * delta;
        this.box(
          e.x,
          e.y,
          7 * k,
          7 * k,
          e.label === 'sting' ? '#ff98fd' : '#fff0a6',
        );
      }
      c.globalAlpha = 1;
    }
  }
}
