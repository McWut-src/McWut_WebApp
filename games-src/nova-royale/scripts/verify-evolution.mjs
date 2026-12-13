// Additional effect-level checks: every described mutation has a mechanical result.
import assert from "node:assert/strict";
import { build } from "esbuild";
const { GameEngine } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      (
        await build({
          entryPoints: ["src/game/engine.ts"],
          bundle: true,
          write: false,
          format: "esm",
          platform: "node",
        })
      ).outputFiles[0].text,
    ).toString("base64")
);
const silent = () => {};
globalThis.window = {
  addEventListener: silent,
  removeEventListener: silent,
  setTimeout: () => 1,
  clearTimeout: silent,
  devicePixelRatio: 1,
};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = silent;
const make = (threat = 1) => {
  const e = new GameEngine(
    {
      getContext: () => ({}),
      style: {},
      parentElement: { clientWidth: 1000, clientHeight: 700 },
      addEventListener: silent,
      removeEventListener: silent,
    },
    {
      playlist: "squad",
      agent: "vyper",
      wingmen: ["ghost", "brute"],
      fx: false,
      sound: false,
      mobile: false,
      threat,
      onSnapshot: silent,
      onEnd: silent,
      onPauseRequest: silent,
    },
  );
  e.phase = "live";
  e.t = 4;
  return e;
};
function install(e, id) {
  e.run.draft = { id: e.run.build.length + 1, kind: "insertion", cards: [id] };
  assert.equal(e.chooseMutation(id), true);
}
const e = make(),
  enemy = e.entities[3],
  p = e.player;
enemy.shield = 0;
enemy.hp = enemy.maxHp = 1000;
install(e, "kinetic");
e.applyDamage(enemy, 20, 0, "bullet");
assert.ok(Math.abs(enemy.hp - 976) < 0.01);
install(e, "split");
p.weapon = "pistol";
p.mag = 12;
for (let i = 0; i < 4; i++) {
  e.t += 0.26;
  e.tryShoot(p);
}
assert.equal(e.bullets.length, 6);
assert.ok(e.run.resonance("assault"));
const before = p.maxShield;
install(e, "aegis");
assert.equal(p.maxShield, before + 45);
assert.equal(e.entities[1].shield, e.entities[1].maxShield);
install(e, "lifeline");
p.hp = 10;
e.squadPulseAt = 0;
e.updateExpedition(0.001);
assert.equal(p.hp, 18);
assert.ok(e.run.resonance("guardian"));
install(e, "harvest");
p.shield = 0;
p.hp = 10;
e.killEntity(e.entities[6], e.entities[1], "bullet");
assert.equal(p.hp, 26);
assert.equal(p.shield, 10);
install(e, "afterburn");
const v = e.entities[7];
v.x = e.entities[8].x;
v.y = e.entities[8].y;
v.shield = 0;
v.hp = 500;
e.killEntity(e.entities[8], p, "bullet");
assert.ok(v.hp < 500);
install(e, "echo");
p.mag = 0;
p.reloadEnd = 0;
e.beginReload(p);
assert.ok(Math.abs(p.reloadEnd - p.reloadStart - 0.65) < 0.001);
p.reloadEnd = 0;
install(e, "haste");
e.dashReadyAt = 0;
e.dash();
assert.ok(e.dashReadyAt - e.t < 1.2);
assert.ok(e.run.resonance("synapse"));
install(e, "arc");
const a = e.entities[9],
  b = e.entities[10];
a.x = b.x = 3850;
a.y = b.y = 2310;
a.shield = b.shield = 0;
a.hp = b.hp = 1000;
e.arcCount = 2;
e.applyDamage(a, 1, 0, "bullet");
assert.ok(b.hp < 1000);
for (const tier of [1, 2, 3]) {
  const f = make(tier);
  f.player.shield = 0;
  f.player.hp = 100;
  f.applyDamage(f.player, 20, 3, "bullet");
  assert.ok(
    Math.abs(100 - f.player.hp - 20 * 0.42 * [1, 1.15, 1.35][tier - 1]) < 0.001,
  );
  f.destroy();
}
// A leader transfer keeps the squad alive, but cannot duplicate Phoenix charges.
const c = make();
c.player.alive = false;
c.player.hp = 0;
c.player.downUntil = 0;
c.phoenixSpent.add("vyper");
const rank = c.crewIds[1],
  count = c.entities.filter((x) => x.alive).length;
c.takeCommand();
assert.equal(c.crewIds[0], rank);
assert.equal(c.player.alive, true);
assert.equal(c.entities.filter((x) => x.alive).length, count);
assert.deepEqual([...c.phoenixSpent], ["vyper"]);
c.destroy();
e.destroy();
console.log(
  "PASS · all nine mutation effects · all three synergy families · threat scaling · survivor command transfer",
);
