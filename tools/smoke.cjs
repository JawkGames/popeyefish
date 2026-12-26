const { chromium } = require('playwright');
const assert = require('node:assert/strict'),
  fs = require('node:fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    let errors = [];
    for (let native of [false, true]) {
      let p = await b.newPage({
        viewport: { width: 1280, height: 720 },
        hasTouch: true,
        locale: 'tr-TR',
      });
      p.on('pageerror', (e) => errors.push(e.message));
      if (native)
        await p.addInitScript(
          () => (window.Capacitor = { isNativePlatform: () => true }),
        );
      await p.route('http://fish.local/**', async (route) => {
        const path =
          new URL(route.request().url()).pathname.slice(1) || 'index.html';
        if (!fs.existsSync(path)) {
          errors.push(path);
          return route.abort();
        }
        if (path === 'js/main.js')
          return route.fulfill({
            contentType: 'application/javascript',
            body:
              fs.readFileSync(path, 'utf8') +
              '\n window.probe=()=>({mode,race,buttons,used,start,audio,web,reel:reel()})',
          });
        return route.fulfill({ path });
      });
      await p.goto('http://fish.local/');
      await p.waitForSelector('#load', { state: 'detached', timeout: 12000 });
      const mode = (m) =>
        p.waitForFunction(
          (m) => probe().mode === m && probe().buttons.length > 0,
          m,
          { timeout: 3000 },
        );
      const tap = (x, y) => p.touchscreen.tap(x, y);
      await mode('menu');
      assert.equal(await p.evaluate(() => probe().web), !native);
      assert.equal(
        await p.evaluate(() => probe().buttons.some((x) => x.x === 1220)),
        !native,
      );
      for (let i of [1, 2, 0]) {
        await tap(60, 40);
        assert.equal(await p.evaluate(() => probe().audio.mode), i);
      }
      await tap(924, 613);
      await mode('language');
      await tap(520, 544);
      await mode('menu');
      await p.waitForFunction(() => document.documentElement.lang === 'ar');
      await tap(924, 490);
      await mode('play');
      await p.mouse.move(390, 270);
      await p.mouse.down();
      await p.mouse.move(520, 602);
      await p.mouse.up();
      await p.waitForFunction(() => probe().race.player.y > 245);
      await tap(75, 38);
      await mode('pause');
      await p.evaluate(() => window.fishBack());
      await mode('play');
      if (native) {
        await p.close();
        continue;
      }
      await p.keyboard.press('p');
      await mode('pause');
      await p.keyboard.press('p');
      await mode('play');
      await p.keyboard.down('Space');
      assert.ok(await p.evaluate(() => probe().reel));
      await p.keyboard.up('Space');
      await p.evaluate(() => (probe().race.time = 0));
      await mode('lose');
      await tap(640, 400);
      await mode('play');
      assert.ok(await p.evaluate(() => probe().used && probe().race.time > 27));
      await p.evaluate(() => (probe().race.time = 0));
      await mode('lose');
      assert.ok(
        await p.evaluate(() => !probe().buttons.some((b) => b.y === 400)),
      );
      await p.evaluate(() => {
        probe().start(5);
        probe().race.end(true);
      });
      await mode('win');
      await tap(640, 400);
      await mode('play');
      assert.ok(
        await p.evaluate(
          () => probe().race.l.n === 6 && probe().race.time > 110,
        ),
      );
      await p.close();
    }
    assert.deepEqual(errors, []);
    console.log(
      'Web and simulated native UI, RTL, sound modes, pointer, pause and rewards passed',
    );
  } finally {
    await b.close();
  }
})();
