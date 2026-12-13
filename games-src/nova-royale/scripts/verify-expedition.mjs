/* Headless simulation of real game rules, without rendering or timeouts. */
import assert from "node:assert/strict";
import { build } from "esbuild";
const compiled = (
  await build({
    entryPoints: ["src/game/engine.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
  })
).outputFiles[0].text;
const { GameEngine } = await import(
  "data:text/javascript;base64," + Buffer.from(compiled).toString("base64")
);
let seed = 1578,
  timer = 0;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const callbacks = new Map();
globalThis.window = {
  addEventListener() {},
  removeEventListener() {},
  innerWidth: 1280,
  innerHeight: 800,
  devicePixelRatio: 1,
  setTimeout(f) {
    callbacks.set(++timer, f);
    return timer;
  },
  clearTimeout(id) {
    callbacks.delete(id);
  },
};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
function match(extra = {}) {
  let snapshot, result;
  const frame = new GameEngine(
    {
      style: {},
      parentElement: { clientWidth: 1280, clientHeight: 800 },
      getContext: () => ({}),
      addEventListener() {},
      removeEventListener() {},
    },
    {
      agent: "vyper",
      playlist: "squad",
      wingmen: ["ghost", "nova"],
      sector: "canopy",
      sound: false,
      fx: false,
      mobile: true,
      onSnapshot: (s) => (snapshot = s),
      onEnd: (r) => (result = r),
      onPauseRequest() {},
      ...extra,
    },
  );
  return {
    e: frame,
    get state() {
      frame.publish();
      return snapshot;
    },
    get result() {
      return result;
    },
  };
}
function advance(e, seconds) {
  for (let k = 0; k < Math.ceil(seconds * 60); k++)
    if (e.phase !== "over") e.update(1 / 60);
}
const f = match(),
  e = f.e;
assert.equal(e.world.w * e.world.h, 2200 * 1400 * 4);
assert.equal(e.teamCount(), 8);
assert.equal(e.entities.length, 24);
assert.equal(e.crewIds.join(","), "vyper,ghost,nova");
advance(e, 3);
assert.equal(f.state.expedition.draft.kind, "insertion");
const at = e.t,
  hp = e.player.hp,
  old = e.run.draft.cards.slice();
advance(e, 10);
assert.equal(e.t, at, "Draft freezes simulation");
assert.equal(e.player.hp, hp);
assert.equal(
  e.chooseMutation("orbital"),
  false,
  "Cannot choose an unoffered perk",
);
assert.ok(e.rerollMutation());
assert.equal(e.run.rerolls, 0);
assert.ok(e.run.draft.cards.every((x) => !old.includes(x)));
assert.equal(e.rerollMutation(), false);
assert.ok(e.chooseMutation(e.run.draft.cards[0]));
assert.equal(e.run.build.length, 1);
const mate = e.entities[1];
const mhp = mate.hp,
  sh = mate.shield;
e.applyDamage(mate, 5000, 0, "bullet");
assert.equal(mate.hp, mhp);
assert.equal(mate.shield, sh);
e.applyDamage(e.player, 5000, 1, "blast");
assert.equal(e.player.hp, hp);
assert.ok(!e.friendly(1, 3));
for (let i = 3; i < 24; i++)
  if (e.entities[i].alive) e.entities[i].nextShot = 1e6;
e.entities[1].x = e.player.x + 30;
e.entities[1].y = e.player.y;
e.killEntity(mate, e.entities[3], "bullet");
assert.ok(!mate.alive && mate.downUntil > e.t);
advance(e, 2.5);
assert.ok(mate.alive);
assert.equal(e.run.revives, 1);
e.run.build = ["aegis", "harvest"];
assert.ok(e.run.resonance("guardian"));
assert.ok(!e.run.resonance("assault"));
e.run.flux = 200;
advance(e, 0.1);
assert.equal(e.run.draft.kind, "mutation");
const offered = e.run.draft.cards.slice();
assert.ok(offered.every((x) => !e.run.has(x)));
e.chooseMutation(offered[0]);
const r = e.relays.find((v) => !v.claimed);
assert.ok(r, "An untouched relay is available");
e.player.x = r.x;
e.player.y = r.y;
e.run.flux = 0;
advance(e, 1.6);
assert.ok(r.claimed);
assert.ok(e.run.flux >= 38);
e.run.flux = 0;
advance(e, 2);
assert.ok(e.run.flux < 6, "Relay cannot be farmed twice");
e.toggleFormation();
assert.equal(e.formation, "spread");
e.markSector("docks");
assert.equal(e.waypoint.name, "Glass Docks");
e.entities.slice(9).forEach((x) => (x.alive = false));
advance(e, 0.03);
assert.equal(e.run.draft.kind, "apex");
assert.equal(e.run.draft.cards.length, 3);
assert.ok(!e.rerollMutation());
e.killEntity(e.entities[2], e.entities[3], "bullet");
assert.ok(!e.entities[2].alive);
e.chooseMutation("phoenix");
assert.ok(e.entities[2].alive);
e.killEntity(e.player, e.entities[3], "bullet");
assert.ok(e.player.alive);
assert.equal(e.phoenixSpent.size, 1);
e.killEntity(e.player, e.entities[3], "bullet");
assert.ok(!e.player.alive);
e.destroy();
console.log(
  "PASS · 4× map area · 8 trios · no friendly fire · paused draft · unique reroll · one-time relays · revive · synergy · apex threshold · Phoenix resurrection",
);
for (const apex of ["orbital", "tempest"]) {
  const f = match(),
    e = f.e;
  advance(e, 2.6);
  e.chooseMutation(e.run.draft.cards[0]);
  e.run.offer("apex");
  e.chooseMutation(apex);
  const enemy = e.entities[3];
  enemy.x = e.player.x + 150;
  enemy.y = e.player.y;
  enemy.hp = enemy.maxHp = 1000;
  enemy.shield = 0;
  const before = enemy.hp;
  e.updateExpedition(0.01);
  assert.ok(enemy.hp < before, `${apex} deals damage`);
  e.destroy();
}
console.log("PASS · both offensive apex powers damage opponents");
const sims = [];
for (let n = 0; n < 12; n++) {
  seed = 3215 + n * 491;
  const f = match({
      research: n === 0 ? 8 : 0,
      sector: ["canopy", "spire", "quarry", "lowlands", "nexus", "docks"][
        n % 6
      ],
    }),
    e = f.e;
  if (n === 0) assert.equal(e.run.rerolls, 3);
  let draftCount = 0;
  for (let j = 0; j < 60 * 230 && e.phase !== "over"; j++) {
    if (e.run.draft) {
      const choice = e.run.draft.cards[n % e.run.draft.cards.length];
      assert.ok(e.chooseMutation(choice));
      draftCount++;
    }
    const p = e.player,
      z = e.zone;
    const foes = e.entities.filter((x) => x.alive && x.id >= 3);
    const target = foes.sort(
      (a, b) =>
        Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(p.x - b.x, p.y - b.y),
    )[0];
    if (!target) break;
    if (Math.hypot(p.x - z.x, p.y - z.y) > z.r - 75)
      e.setMove(Math.sign(z.x - p.x), Math.sign(z.y - p.y));
    else if (n % 4 === 3) e.setMove(Math.sin(e.t * 0.7), Math.cos(e.t * 0.6));
    else {
      const d = Math.hypot(target.x - p.x, target.y - p.y);
      e.setMove(
        d > 315 ? (target.x - p.x) / d : Math.sin(e.t * 1.5),
        d > 315 ? (target.y - p.y) / d : Math.cos(e.t * 1.65),
      );
    }
    e.setFiring(n % 4 !== 3);
    if (j % 340 === 0 && n % 4 !== 3) e.throwGrenade();
    e.update(1 / 60);
  }
  assert.equal(e.phase, "over", "Every expedition must resolve");
  callbacks.get(e.endTimer)?.();
  const rr = f.result;
  assert.ok(rr);
  assert.equal(rr.total, 8);
  assert.ok(rr.placement >= 1 && rr.placement <= 8);
  assert.ok(rr.expedition.build.length >= 1);
  assert.equal(rr.expedition.members.length, 3);
  assert.equal(rr.expedition.build.length, new Set(rr.expedition.build).size);
  sims.push({
    rank: rr.placement,
    time: rr.time,
    teamKills: rr.expedition.squadKills,
    mutations: draftCount,
    apex: rr.expedition.apex ?? "—",
  });
  e.destroy();
}
console.table(sims);
const fresh = match();
assert.equal(fresh.e.run.build.length, 0);
assert.equal(fresh.e.run.flux, 0);
fresh.e.destroy();
console.log(
  "PASS · 12 completed expeditions across six insertion sectors · team placement · run builds reset",
);
