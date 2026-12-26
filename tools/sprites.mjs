import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { chromium } from 'playwright';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const page = await browser.newPage();
const src = ['fish', 'captain', 'poses', 'coast', 'helm', 'crew', 'flex'].map(
  (n) =>
    'data:image/png;base64,' +
    readFileSync('assets/src/' + n + '.png').toString('base64'),
);
const font =
  'data:font/woff2;base64,' +
  readFileSync('assets/lilita-one-latin-400-normal.woff2').toString('base64');
const output = await page.evaluate(
  async ([font, ...src]) => {
    document.fonts.add(
      await new FontFace('Lilita', 'url(' + font + ')').load(),
    );
    const [fish, captain, poses, coast, helm, crew, flex] = await Promise.all(
      src.map(async (s) => {
        let i = new Image();
        i.src = s;
        await i.decode();
        return i;
      }),
    );
    const tiles = {},
      frames = {};
    function canvas(w, h) {
      let c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c.getContext('2d', { willReadFrequently: true });
    }
    function crop(id, img, x, y, w, h, max = 212) {
      const c = canvas(w, h);
      c.drawImage(img, -x, -y);
      const data = c.getImageData(0, 0, w, h);
      let l = w,
        r = 0,
        t = h,
        b = 0;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          let k = (j * w + i) * 4 + 3;
          if (data.data[k] < 48) {
            data.data[k] = 0;
            continue;
          }
          l = Math.min(l, i);
          r = Math.max(r, i);
          t = Math.min(t, j);
          b = Math.max(b, j);
        }
      c.putImageData(data, 0, 0);
      const scale = Math.min(1, max / Math.max(r - l + 1, b - t + 1));
      const d = canvas(
        Math.ceil((r - l + 1) * scale),
        Math.ceil((b - t + 1) * scale),
      );
      d.drawImage(
        c.canvas,
        l,
        t,
        r - l + 1,
        b - t + 1,
        0,
        0,
        d.canvas.width,
        d.canvas.height,
      );
      tiles[id] = d.canvas;
    }
    for (let i = 0; i < 16; i++) {
      let j = i % 4,
        k = i >> 2,
        x = [0, 312, 626, 935, 1254],
        y = [0, 322, 632, 946, 1254];
      if (k === 3) x = [0, 300, 625, 940, 1254];
      crop('f' + i, fish, x[j], y[k], x[j + 1] - x[j], y[k + 1] - y[k], 288);
    }
    for (let i = 0; i < 4; i++)
      crop('c' + i, captain, (i % 2) * 627, (i >> 1) * 627, 627, 627, 270);
    for (let i = 0; i < 5; i++) crop('p' + i, poses, i * 300, 0, 300, 300, 300);
    crop('coast', coast, 0, 0, coast.width, coast.height, 1000);
    function draw(c, id, x, y, w, angle = 0) {
      let a = tiles[id],
        h = (w * a.height) / a.width;
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.drawImage(a, -w / 2, -h / 2, w, h);
      c.restore();
    }
    function line(c, points, width, color) {
      c.beginPath();
      c.moveTo(...points[0]);
      for (let p of points.slice(1))
        p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.stroke();
    }
    tiles.cast = tiles.p0;
    tiles.cheer = tiles.p3;
    crop('flex', flex, 0, 0, flex.width, flex.height, 285);
    const hero = canvas(640, 640);
    for (const [w, col] of [
      [24, '#12152b'],
      [14, '#ffa634'],
      [4, '#ffe7ab'],
    ])
      line(
        hero,
        [
          [345, 593],
          [490, 220, 623, 179],
        ],
        w,
        col,
      );
    line(
      hero,
      [
        [623, 179],
        [631, 372, 572, 453],
      ],
      4,
      '#132339',
    );
    draw(hero, 'p0', 231, 345, 446);
    for (let [rad, col] of [
      [53, '#151430'],
      [44, '#ffc133'],
      [32, '#984025'],
      [22, '#ffe569'],
    ]) {
      hero.fillStyle = col;
      hero.beginPath();
      hero.arc(457, 458, rad, 0, 7);
      hero.fill();
    }
    draw(hero, 'f6', 535, 515, 181, -0.51);
    tiles.hero = hero.canvas;
    const logo = canvas(700, 320);
    logo.textAlign = 'center';
    logo.lineJoin = 'round';
    for (let [word, size, y] of [
      ['POPEYE', 166, 140],
      ['FISH', 184, 286],
    ]) {
      logo.font = size + 'px Lilita';
      for (let [color, width, dy] of [
        ['#092040', 35, 12],
        ['#ffec95', 28, 0],
        ['#102747', 20, 0],
        ['#bc471b', 7, 5],
      ]) {
        logo.strokeStyle = color;
        logo.lineWidth = width;
        logo.strokeText(word, 350, y + dy);
      }
      let g = logo.createLinearGradient(0, y - size * 0.7, 0, y);
      g.addColorStop(0, '#fffdd6');
      g.addColorStop(0.42, '#ffdf49');
      g.addColorStop(1, '#ff9321');
      logo.fillStyle = g;
      logo.fillText(word, 350, y);
    }
    tiles.logo = logo.canvas;
    const layers = canvas(640, 640);
    for (let [i, pal] of [
      ['#1b99df', '#ffe8a4', '#12c9ca', '#074486', '#061d4a'],
      ['#126be6', '#bcffff', '#0ce2de', '#00669b', '#071940'],
      ['#7f419a', '#ffb35d', '#e58576', '#42599b', '#160f44'],
      ['#090b38', '#5167af', '#3788ae', '#13356b', '#080e27'],
    ].entries()) {
      let x = i * 160;
      for (let [y, end, colors] of [
        [0, 190, pal.slice(0, 2)],
        [194, 640, pal.slice(2)],
      ]) {
        let g = layers.createLinearGradient(0, y, 0, end);
        colors.forEach((v, j) => g.addColorStop(j / (colors.length - 1), v));
        layers.fillStyle = g;
        layers.fillRect(x + 2, y, 156, end - y);
        crop(
          (y ? 'water' : 'sky') + i,
          layers.canvas,
          x + 2,
          y,
          156,
          end - y,
          446,
        );
      }
    }
    let bubble = canvas(60, 60);
    bubble.lineWidth = 3;
    bubble.strokeStyle = '#cdffffaa';
    bubble.beginPath();
    bubble.arc(30, 30, 27, 0, 7);
    bubble.stroke();
    bubble.fillStyle = 'white';
    bubble.beginPath();
    bubble.arc(21, 15, 5, 0, 7);
    bubble.fill();
    tiles.bubble = bubble.canvas;
    const fx = canvas(420, 320);
    draw(fx, 'bubble', 48, 66, 60);
    draw(fx, 'f15', 250, 156, 302);
    const anglers = canvas(1800, 600);
    for (const [i, id] of [
      'p0',
      'cast',
      'p0',
      'flex',
      'cheer',
      'p4',
      'c0',
      'c1',
      'c2',
      'c3',
    ].entries()) {
      let x = (i % 6) * 300 + 150,
        y = i < 6 ? 150 : 450,
        d = i < 6 ? 1 : -1;
      draw(
        anglers,
        id,
        x - 32 * d,
        y,
        i === 2 ? 205 : 181,
        i === 2 ? -0.23 : i === 1 ? 0.25 : 0,
      );
      for (let [w, col] of [
        [12, '#182239'],
        [6, '#ffa931'],
      ])
        line(
          anglers,
          [
            [x + 24 * d, y + 70],
            [x + 75 * d, y - 75, x + 136 * d, y - 92 + (i === 1 ? 85 : 0)],
          ],
          w,
          col,
        );
      draw(anglers, i < 6 ? 'f13' : 'f14', x, y + 96, 228);
    }
    const cover = canvas(1280, 720);
    cover.drawImage(tiles.sky0, 0, 0, 1280, 486);
    cover.fillStyle = '#fff4b5';
    cover.beginPath();
    cover.arc(532, 204, 112, 0, 7);
    cover.fill();
    draw(
      cover,
      'coast',
      640,
      485 - (640 * tiles.coast.height) / tiles.coast.width,
      1280,
    );
    cover.drawImage(tiles.water0, 0, 480, 1280, 240);
    for (let i = 0; i < 90; i++)
      line(
        cover,
        [
          [(i * 139) % 1280, 485 + ((i * 79) % 230)],
          [((i * 139) % 1280) + 20 + (i % 75), 485 + ((i * 79) % 230)],
        ],
        3,
        '#afffff55',
      );
    draw(cover, 'f15', 451, 525, 346);
    draw(cover, 'hero', 322, 300, 568);
    draw(cover, 'f13', 258, 545, 520);
    draw(cover, 'f15', 86, 598, 148);
    draw(cover, 'f1', 577, 651, 165, -0.32);
    draw(cover, 'logo', 928, 212, 643);
    const atlas = canvas(2048, 2048);
    let x = 2,
      y = 2,
      row = 0;
    for (let [id, a] of Object.entries(tiles).sort(
      (a, b) => b[1].height - a[1].height,
    )) {
      if (x + a.width > 2046) {
        x = 2;
        y += row + 4;
        row = 0;
      }
      if (y + a.height > 2048) throw Error(id);
      atlas.drawImage(a, x, y);
      frames[id] = [x, y, a.width, a.height];
      row = Math.max(row, a.height);
      x += a.width + 4;
    }
    return {
      frames,
      fx: fx.canvas.toDataURL(),
      anglers: anglers.canvas.toDataURL(),
      atlas: atlas.canvas.toDataURL(),
      cover: cover.canvas.toDataURL(),
      icon: hero.canvas.toDataURL(),
      layers: layers.canvas.toDataURL(),
      logo: logo.canvas.toDataURL(),
    };
  },
  [font, ...src],
);
await browser.close();
writeFileSync('assets/atlas.json', JSON.stringify(output.frames));
for (let k of ['atlas', 'cover', 'icon', 'layers', 'logo', 'anglers', 'fx']) {
  let b = Buffer.from(output[k].split(',')[1], 'base64');
  if (k === 'atlas' || k === 'cover')
    await sharp(b)
      .webp({ quality: 94 })
      .toFile('assets/' + k + '.webp');
  if (k !== 'atlas')
    writeFileSync('assets/' + (k === 'icon' ? '' : 'src/') + k + '.png', b);
}
