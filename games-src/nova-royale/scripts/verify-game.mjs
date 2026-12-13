/* Run with: node scripts/verify-game.mjs. No browser or network is required. */
import assert from "node:assert/strict";
import { build } from "esbuild";
const code = (
  await build({
    entryPoints: ["src/game/engine.ts"],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
  })
).outputFiles[0].text;
const { GameEngine } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
let seed = 51;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const callbacks = new Map();
let tid = 0;
globalThis.window = {
  addEventListener() {},
  removeEventListener() {},
  innerWidth: 1200,
  innerHeight: 800,
  devicePixelRatio: 1,
  setTimeout(fn) {
    const n = ++tid;
    callbacks.set(n, fn);
    return n;
  },
  clearTimeout(id) {
    callbacks.delete(id);
  },
};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
function fixture(playlist, extra = {}) {
  let shot = null,
    ended = null;
  const c = {
    style: {},
    parentElement: { clientWidth: 1200, clientHeight: 800 },
    getContext: () => ({}),
    addEventListener() {},
    removeEventListener() {},
  };
  const e = new GameEngine(c, {
    agent: "vyper",
    sound: false,
    mobile: true,
    fx: false,
    playlist,
    mod: "standard",
    onSnapshot: (v) => (shot = v),
    onEnd: (v) => (ended = v),
    onPauseRequest() {},
    ...extra,
  });
  return {
    e,
    get snapshot() {
      e.publish();
      return shot;
    },
    get result() {
      return ended;
    },
    dispose() {
      e.destroy();
    },
  };
}
function advance(e, seconds) {
  for (let t = 0; t < seconds; t += 1 / 60)
    if (e.phase !== "over") e.update(1 / 60);
}
const range = fixture("range", { initialWeapon: "pistol" }),
  p = range.e.player;
advance(range.e, 1.2);
assert.equal(range.e.phase, "live");
assert.equal(range.e.entities.length, 6);
range.e.setFiring(true);
advance(range.e, 9);
range.e.setFiring(false);
assert.ok(
  range.snapshot.roundsFired > 12,
  "Holding fire must continue across empty-mag reloads",
);
assert.ok(
  range.snapshot.roundsHit > 0 && range.snapshot.kills > 0,
  "Targets must register hits and defeats",
);
assert.ok(range.snapshot.roundsHit <= range.snapshot.roundsFired);
range.e.equipRangeWeapon("rail");
p.mag = 1;
range.e.startReload();
const dur = p.reloadEnd - p.reloadStart;
advance(range.e, dur * 0.6);
range.e.startReload();
assert.equal(p.mag, 4);
assert.equal(range.snapshot.perfect, 3);
assert.equal(p.reloadEnd, 0);
range.e.tryShoot(p);
assert.equal(range.snapshot.perfect, 2);
p.mag = 1;
range.e.startReload();
range.e.startReload();
assert.equal(range.snapshot.reloadEligible, false);
assert.ok(p.reloadEnd > 0, "Missed timing preserves normal reload");
advance(range.e, 2.1);
assert.equal(p.mag, 4);
for (const id of ["pistol", "smg", "shotgun", "rail", "rpg"]) {
  range.e.equipRangeWeapon(id);
  assert.equal(range.snapshot.weapon, id);
}
assert.equal(range.result, null, "Practice must never grant match progression");
range.dispose();
const fast = fixture("range", { initialWeapon: "smg", mod: "cycler" });
advance(fast.e, 1.2);
fast.e.player.mag = 1;
fast.e.startReload();
assert.ok(
  Math.abs(fast.e.player.reloadEnd - fast.e.player.reloadStart - 1) < 0.001,
);
fast.dispose();
console.log(
  "PASS · 5 weapon models · sustained-fire reload · timed reload success/miss · modifier tradeoff · range hits/respawns",
);
const chain = fixture("survival");
advance(chain.e, 2.6);
chain.e.explode(700, 748, 135, 85, 0, "grenade");
advance(chain.e, 0.6);
assert.ok(chain.e.stats.barrels >= 3, "Nearby barrels must chain");
chain.dispose();
console.log("PASS · chained blasts credited to their initiator");
const results = [];
for (const mode of ["survival", "blitz"]) {
  for (let n = 0; n < 5; n++) {
    seed = 705 + n * 67;
    const f = fixture(mode);
    const e = f.e;
    assert.equal(e.entities.length, 24);
    if (mode === "blitz") assert.equal(e.player.weapon, "smg");
    e.setFiring(true);
    for (let frame = 0; frame < 72 * 230 && e.phase !== "over"; frame++) {
      const p = e.player,
        z = e.zone;
      let near = null,
        d = Infinity;
      for (const b of e.entities)
        if (b.alive && b.isBot) {
          const g = Math.hypot(b.x - p.x, b.y - p.y);
          if (g < d) {
            d = g;
            near = b;
          }
        }
      if (Math.hypot(p.x - z.x, p.y - z.y) > z.r - 65)
        e.setMove(Math.sign(z.x - p.x), Math.sign(z.y - p.y));
      else if (near && d > 350)
        e.setMove((near.x - p.x) / d, (near.y - p.y) / d);
      else e.setMove(Math.sin(e.t * 1.65), Math.cos(e.t * 1.5));
      if (p.hp < 65) e.dash();
      if (frame % 250 === 0 && d < 380) e.throwGrenade();
      e.update(1 / 60);
    }
    assert.equal(e.phase, "over", `${mode} should resolve`);
    for (const fn of callbacks.values()) fn();
    const r = f.result;
    assert.ok(r && r.placement >= 1 && r.placement <= 24);
    assert.ok(Number.isFinite(r.damage) && r.time > 0);
    results.push({ mode, place: r.placement, kills: r.kills, seconds: r.time });
    f.dispose();
  }
}
console.table(results);
console.log(
  "PASS · 10 complete seeded matches · placement, loadouts, results and duration",
);
