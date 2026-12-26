import { C, AD_CONFIG } from './config.js';
import { Race } from './race.js';
import { View } from './view.js';
import { platform } from './platform.js';
import { LANGUAGES } from './languages.js';
import { t, lang, rtl, select } from './i18n.js';
import { read, save } from './save.js';
import { ads } from './ads.js';
import { audio } from './audio.js';
platform.applyBodyClass();
const web = !platform.isNativeApp();
let mode = 'menu',
  race,
  v,
  cover,
  canvas,
  clock = 0,
  acc = 0,
  bonusClock = 0,
  drag = null,
  hold = null,
  used = false,
  ends = 0,
  error = 0,
  shown = 0,
  lowTime = 0;
let best = +read('best', 0),
  stage = +read('stage', 1);
const keys = new Set(),
  buttons = [];
const reel = () => hold !== null || keys.has('Space');
function release() {
  drag = hold = null;
  keys.clear();
}
function change(state) {
  release();
  mode = state;
  buttons.length = 0;
  error = 0;
}
function sound(event, h) {
  v.effect(event, h);
  if (!h.ai || event === 'crash') audio.play(event);
  if (!h.ai && event === 'shot') navigator.vibrate?.(25);
}
function start(n = stage, score = 0, extra = 0) {
  race = new Race(n, score, extra, sound);
  for (let e of v.effects) e.life = 0;
  change('play');
  acc = 0;
}
function updateBest(score) {
  if (score > best) {
    best = score;
    save('best', best);
  }
}
function finish() {
  change(race.result);
  bonusClock = shown = 0;
  updateBest(race.score + race.bonus);
  if (mode === 'win') {
    stage = race.l.n + 1;
    save('stage', stage);
  }
  audio.play(mode === 'win' ? 'clear' : 'die');
  if (++ends % AD_CONFIG.every === 0) ads.maybeInterstitial();
}
function pause() {
  if (mode === 'play') change('pause');
  else if (mode === 'pause') change('play');
}
function back() {
  if (ads.busy) return true;
  if (mode === 'menu') return false;
  if (mode === 'play' || mode === 'pause') pause();
  else change('menu');
  return true;
}
window.fishBack = back;
async function full() {
  try {
    if (document.fullscreenElement) {
      screen.orientation?.unlock?.();
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
      await screen.orientation?.lock?.('landscape');
    }
  } catch {}
}
function pointer(e) {
  let b = canvas.getBoundingClientRect(),
    x = (e.clientX - b.left) / b.width,
    y = (e.clientY - b.top) / b.height;
  if (document.fullscreenElement && innerHeight > innerWidth)
    return [y * 1280, (1 - x) * 720];
  return [x * 1280, y * 720];
}
function bind() {
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    e.preventDefault();
    if (ads.busy) return;
    audio.init();
    canvas.setPointerCapture(e.pointerId);
    const [x, y] = pointer(e);
    if (mode === 'play' && e.button === 2) {
      hold = e.pointerId;
      return;
    }
    const b = buttons.findLast(
      (b) => Math.abs(x - b.x) <= b.w / 2 && Math.abs(y - b.y) <= b.h / 2,
    );
    if (b) {
      if (b.fn === 'hold') hold = e.pointerId;
      else {
        audio.play('click');
        b.fn();
      }
      return;
    }
    if (mode === 'play' && y >= 205) {
      drag = e.pointerId;
      race.aim(x, y);
    }
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === drag && mode === 'play') race.aim(...pointer(e));
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        if (e.pointerId === hold) hold = null;
        if (e.pointerId === drag) drag = null;
      };
  if (web) {
    window.onkeydown = (e) => {
      if (e.repeat || ads.busy) return;
      audio.init();
      keys.add(e.code);
      if (e.code === 'KeyP') pause();
      if (e.code === 'KeyO') full();
      if (e.code === 'Escape') back();
    };
    window.onkeyup = (e) => keys.delete(e.code);
  }
  const background = () => {
    release();
    if (mode === 'play') change('pause');
  };
  window.addEventListener('blur', background);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      background();
      audio.ctx?.suspend();
    } else if (!ads.busy) audio.ctx?.resume();
  });
}
function button(x, y, w, h, label, fn, tone = 'blue', size = 30) {
  let [fill, border, shadow] = {
    gold: ['#f9a41a', '#ffea91', '#aa430c'],
    green: ['#0ba678', '#9cffbd', '#05515c'],
    red: ['#e35441', '#ffad79', '#912f28'],
  }[tone] || ['#125482', '#70d6f5', '#06243f'];
  v.box(x, y + 5, w + 4, h + 4, shadow, '#061f38', h * 0.36);
  v.box(x, y, w, h, fill, border, h * 0.36);
  v.box(x, y - h * 0.31, w * 0.78, 3, '#ffffff52');
  v.text(label, x, y + 1, size, '#fffcef', w - 16);
  buttons.push({ x, y, w, h: h + 6, fn });
}
function toolbar() {
  let y = mode === 'play' ? 112 : 40;
  button(
    60,
    y,
    60,
    55,
    ['♫', '♪ FX', '×'][audio.mode],
    () => audio.cycle(),
    'blue',
    audio.mode === 1 ? 20 : 34,
  );
  if (web) {
    button(1220, y, 60, 55, '', full);
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        v.box(1220 + i * 13, y + j * 8, 4, 14, 'white');
        v.box(1220 + i * 8, y + j * 13, 14, 4, 'white');
      }
  }
}
function menu() {
  v.c.drawImage(cover, 0, 0, 1280, 720);
  v.box(924, 518, 444, 279, '#062441e8', '#ffdc85', 34);
  v.text(t.best + '  ' + best, 924, 413, 30, '#ffe778', 375);
  button(
    924,
    490,
    362,
    79,
    t.play.toLocaleUpperCase(lang.code),
    () => {
      used = false;
      start();
    },
    'green',
    46,
  );
  v.text((stage > 30 ? '∞  ' : '') + t.stage + ' ' + stage, 924, 564, 26);
  button(
    924,
    613,
    307,
    51,
    t.language + '  ·  ' + lang.name,
    () => change('language'),
    'blue',
    25,
  );
  toolbar();
  v.text('v' + C.surum, 80, 688, 24);
  if (web)
    v.text(
      '← ↑ ↓ →   ·   SPACE  ' + t.reel + '   ·   P  ' + t.pause + '   ·   O  ⛶',
      924,
      691,
      22,
      '#c4edff',
      625,
    );
}
function modal(w, h) {
  v.box(640, 360, 1280, 720, '#0218329f', '', 0);
  v.box(640, 360, w, h, '#082d50f5', '#ffdb8a', 32);
}
function languages() {
  modal(1060, 565);
  v.text(t.language, 640, 143, 46, '#ffe170');
  button(1105, 136, 60, 55, '×', back, 'red', 39);
  LANGUAGES.forEach((l, i) => {
    let j = rtl ? 3 - (i % 4) : i % 4;
    button(
      281 + j * 239,
      244 + Math.floor(i / 4) * 100,
      214,
      72,
      l.name,
      () => {
        select(l.code);
        change('menu');
      },
      l === lang ? 'green' : 'blue',
      29,
    );
  });
}
function hud() {
  const { l, player, rival, time, power } = race;
  for (let h of [player, rival]) {
    let x = h.ai ? 822 : 458,
      bar = h.ai ? '#ff865b' : '#34efad';
    v.box(x, 38, 257, 61, '#052643e8', '#b4f8ff');
    v.text(
      (h.ai ? 'Barnacle' : 'Popeye') + '   ' + h.kg + ' / ' + l.goal + ' kg',
      x,
      28,
      24,
      'white',
      232,
    );
    v.box(x, 53, 226, 11, '#031934');
    let w = Math.min(1, h.kg / l.goal) * 226;
    if (w) v.box(x - 113 + w / 2, 53, w, 11, bar);
  }
  v.box(640, 39, 99, 68, '#062541', '#ffda74');
  v.text(
    Math.ceil(time) + 's',
    640,
    40,
    35,
    time < 11 ? '#ff6853' : '#ffe682',
    90,
  );
  button(75, 38, 70, 51, '', pause, 'blue', 30);
  for (let x of [68, 82]) v.box(x, 38, 8, 25, 'white');
  v.text(
    (l.n > 30 ? '∞ ' : '') + t.stage + ' ' + l.n,
    219,
    39,
    31,
    'white',
    194,
  );
  v.box(1103, 38, 271, 62, '#052643dd');
  v.text(t.score + '  ' + race.score, 1103, 24, 26, '#ffdc60', 251);
  v.text(
    t.best + '  ' + Math.max(best, race.score),
    1103,
    52,
    21,
    'white',
    251,
  );
  toolbar();
  if (power > 0) {
    v.box(640, 113, 160, 55, '#006c43', '#adff76');
    v.sprite('f12', 600, 112, 41);
    v.text(Math.ceil(power) + ' s', 670, 114, 30);
  }
  if (l.n === 1 && race.age < 7 && !player.kg) {
    v.box(640, 177, 660, 46, '#03274aeb');
    v.text(t.hint, 640, 176, 25, '#fffdbb', 632);
  }
  button(
    1150,
    635,
    190,
    104,
    t.reel.toLocaleUpperCase(lang.code),
    'hold',
    reel() ? 'green' : 'gold',
    34,
  );
}
function result(delta) {
  let win = mode === 'win',
    n = race.l.n;
  modal(650, 560);
  v.text(
    win ? t.win : mode === 'pause' ? t.pause : t.over,
    640,
    146,
    55,
    '#ffdf61',
    590,
  );
  v.text(
    'Popeye   ' +
      race.player.kg +
      ' kg     •     ' +
      race.rival.kg +
      ' kg   Barnacle',
    640,
    210,
    30,
    'white',
    566,
  );
  if (mode === 'pause') {
    button(640, 337, 390, 83, t.resume, pause, 'green', 38);
    button(640, 477, 350, 70, t.menu, () => change('menu'));
    return;
  }
  if (win) {
    bonusClock += delta;
    const k = Math.min(1, bonusClock / 1.55);
    let amount = Math.floor(race.bonus * k);
    if (
      Math.floor(bonusClock * 8) !== Math.floor((bonusClock - delta) * 8) &&
      shown < race.bonus
    )
      audio.play('pop');
    shown = amount;
    v.text(
      t.time +
        '  +' +
        Math.floor(race.time) * 10 +
        '     ' +
        t.lead +
        '  +' +
        (race.player.kg - race.rival.kg) * 25,
      640,
      266,
      27,
      '#88edff',
      567,
    );
  }
  v.text(
    t.score + '   ' + (race.score + shown),
    640,
    win ? 319 : 289,
    43,
    '#ffe579',
    558,
  );
  const next = (extra = 0) => start(n + 1, race.score + race.bonus, extra);
  if ((win && n % 5 === 0) || (!win && !used)) {
    button(
      640,
      400,
      552,
      68,
      (web ? '' : t.ad + ' · ') +
        (win ? t.next + ' +20 s' : t.resume + ' +30 s'),
      async () => {
        let ok = await (win
          ? ads.showRewardedInterstitial()
          : ads.showRewarded());
        if (!ok) {
          error = clock + 2;
          return;
        }
        if (win) next(20);
        else {
          used = true;
          race.revive();
          change('play');
        }
      },
      'gold',
      29,
    );
  }
  button(
    640,
    496,
    410,
    72,
    win ? t.next : t.retry,
    () => {
      if (win) next();
      else {
        used = false;
        start(n, race.startScore);
      }
    },
    'green',
    36,
  );
  button(640, 584, 294, 55, t.menu, () => change('menu'));
  if (error > clock) v.text(t.error, 640, 665, 30, '#ff9684');
}
function tick(ms) {
  let delta = Math.min(0.1, ms / 1000);
  clock += delta;
  lowTime = Math.max(
    0,
    lowTime + (ms > 1000 / C.lowFPS ? delta : -delta * 0.4),
  );
  if (lowTime > 2) v.low = true;
  if (mode === 'play') {
    acc += delta;
    while (acc >= C.step && mode === 'play') {
      acc -= C.step;
      let x = keys.has('ArrowRight') - keys.has('ArrowLeft'),
        y = keys.has('ArrowDown') - keys.has('ArrowUp');
      if (x || y) race.aim(race.player.tx + x * 6, race.player.ty + y * 6);
      race.step(reel());
      if (race.result) finish();
    }
  }
  buttons.length = 0;
  v.c.direction = rtl ? 'rtl' : 'ltr';
  document.documentElement.lang = lang.code;
  if (mode === 'menu' || mode === 'language') {
    menu();
    if (mode === 'language') {
      buttons.length = 0;
      languages();
    }
  } else {
    v.race(race, mode === 'pause' ? 0 : delta);
    if (mode === 'play') hud();
    else result(delta);
  }
}
class Bay extends Phaser.Scene {
  preload() {
    this.load.image('atlas', 'assets/atlas.webp');
    this.load.json('frames', 'assets/atlas.json');
    this.load.image('cover', 'assets/cover.webp');
    this.load.on(
      'progress',
      (p) =>
        (document.getElementById('color').style.clipPath =
          'inset(0 ' + (100 - p * 100) + '% 0 0)'),
    );
  }
  create() {
    canvas = this.game.canvas;
    v = new View(
      canvas.getContext('2d'),
      this.textures.get('atlas').getSourceImage(),
      this.cache.json.get('frames'),
    );
    cover = this.textures.get('cover').getSourceImage();
    this.game.events.on('postrender', () => tick(this.game.loop.delta));
    bind();
    ads.init(audio);
    setTimeout(() => document.getElementById('load').remove(), 270);
  }
}
Promise.all([
  document.fonts.load('24px Lilita', 'POPEYE FISH Ğ'),
  document.fonts.ready,
]).then(
  () =>
    new Phaser.Game({
      type: Phaser.CANVAS,
      width: C.width,
      height: C.height,
      scene: Bay,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false },
      fps: { target: C.fps },
      banner: false,
    }),
);
