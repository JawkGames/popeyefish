import assert from 'node:assert/strict';
import { Race } from '../js/race.js';
import { level } from '../js/levels.js';
import { LANGUAGES } from '../js/languages.js';
import { select, t } from '../js/i18n.js';
for (const l of LANGUAGES) {
  select(l.code);
  assert.equal(Object.values(t).filter(Boolean).length, 18);
}
for (let i = 1; i <= 50; i++) {
  const l = level(i);
  assert.equal(l.rows.length, 6);
  assert.ok(l.rows.every((row) => row.size >= 2 && row.speed > 0));
  let r = new Race(i);
  while (!r.result) r.step();
  assert.equal(r.result, 'lose');
  assert.ok(r.time === 0 || r.rival.kg >= r.l.goal);
  r.revive();
  r.step();
  assert.equal(r.result, '');
}
function fixture(id) {
  let r = new Race(1);
  r.sharks = [];
  r.fish = [{ id, x: 340, y: 454, v: 0, base: 454, special: true, sleep: 0 }];
  r.rival.wait = 100;
  r.aim(340, 454);
  for (let i = 0; i < 36; i++) r.step();
  return r;
}
function haul(id, reel) {
  let r = fixture(id);
  assert.equal(r.player.catch.id, id);
  while (r.player.catch) r.step(reel);
  assert.equal(r.player.kg, id === 5 ? 12 : id === 6 ? 20 : 0);
  return r.age;
}
assert.ok(haul(5, true) < haul(5, false));
haul(10, true);
haul(6, true);
assert.ok(fixture(7).player.stun > 0);
assert.ok(fixture(12).power > 5);
for (let who of ['player', 'rival']) {
  let r = fixture(5);
  let h = r[who];
  Object.assign(h, {
    active: true,
    wait: 0,
    catch: { kg: 12, id: 5 },
    anchor: 340,
    y: 251,
  });
  r.sharks = [{ x: 340, y: 251, v: 80, bite: 0 }];
  r.step();
  assert.equal(h.catch, null);
  assert.ok(r.sharks[0].bite > 0);
}
let r = fixture(6);
r.player.kg = 12;
while (!r.result) r.step(true);
assert.equal(r.result, 'win');
assert.equal(r.bonus, Math.floor(r.time) * 10 + 32 * 25);
console.log('Race, hazards, bonus, 50 levels and 16 languages passed');
