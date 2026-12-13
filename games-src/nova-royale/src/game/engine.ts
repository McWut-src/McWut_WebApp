import {
  AGENTS,
  BOT_COLORS,
  BOT_NAMES,
  POWERUPS,
  POWER_IDS,
  WEAPONS,
  type AgentDef,
  type PowerId,
  type WeaponId,
} from "./data";
import { PostFX } from "./postfx";
import { arenaSurface, drawOperative, smokeCloud } from "./arena-art";
import {
  MODS,
  WEAPON_FEEL,
  WEAPON_IDS,
  type ModId,
  type Playlist,
} from "./operations";
import { weaponReport, mechanism } from "./weapon-audio";
import {
  drawStructure,
  drawFuelDrum,
  drawPickup,
  loadMaterials,
} from "./scene-props";

import {
  THREATS,
  type Threat,
  FIELD,
  BAY,
  DISTRICTS,
  SPECIALISTS,
  BRANCHES,
  MUTATIONS,
  ExpeditionRun,
  districtAt,
  districtById,
  wingmates,
  sectorWalls,
  type AgentId,
  type DistrictId,
  type MutationId,
  type Draft,
  type RunRecord,
} from "./expedition";
import { FieldNavigation } from "./navigation";
export const WORLD = FIELD;

export interface FeedItem {
  id: number;
  text: string;
  name: string;
  color: string;
  kind: "kill" | "pickup" | "system";
}

export interface BuffView {
  id: PowerId;
  name: string;
  glyph: string;
  color: string;
  remaining: number;
  total: number;
}

export interface Announce {
  id: number;
  title: string;
  sub: string;
  color: string;
}

export interface HudSnapshot {
  world: { w: number; h: number };
  district: string;
  waypoint: { x: number; y: number; name: string } | null;
  expedition: null | {
    seed: string;
    flux: number;
    target: number;
    build: MutationId[];
    draft: Draft | null;
    rerolls: number;
    squads: number;
    teamKills: number;
    formation: "close" | "spread";
    revives: number;
    apex: MutationId | null;
    sectorCount: number;
    relays: { x: number; y: number; claimed: boolean; progress: number }[];
    crew: {
      id: number;
      agent: AgentId;
      name: string;
      hp: number;
      maxHp: number;
      alive: boolean;
      down: number;
      revive: number;
    }[];
  };
  obstacles: readonly Wall[];
  heat: number;
  perfect: number;
  reloadEligible: boolean;
  roundsFired: number;
  roundsHit: number;
  phase: "drop" | "live" | "over";
  started: boolean;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  alive: number;
  total: number;
  kills: number;
  time: number;
  weapon: WeaponId;
  weaponName: string;
  weaponShort: string;
  weaponColor: string;
  mag: number;
  magSize: number;
  reloading: boolean;
  reloadPct: number;
  feed: FeedItem[];
  outside: boolean;
  closing: boolean;
  nextIn: number;
  zonePhase: number;
  zoneDamage: number;
  dashReady: number;
  grenades: number;
  maxGrenades: number;
  grenadeReady: number;
  buffs: BuffView[];
  drop: { x: number; y: number; landed: boolean; eta: number } | null;
  announce: Announce | null;
  pickups: { x: number; y: number; color: string }[];
  leader: string;
  leaderKills: number;
  spree: number;
  spreeLabel: string;
  dots: {
    x: number;
    y: number;
    alive: boolean;
    you: boolean;
    ally: boolean;
    color: string;
  }[];
  top: { name: string; kills: number; you: boolean; alive: boolean }[];
  zone: { x: number; y: number; r: number; nx: number; nr: number };
}

export interface GameResult {
  expedition?: RunRecord;
  placement: number;
  kills: number;
  bestSpree: number;
  damage: number;
  time: number;
  victory: boolean;
  alive: number;
  total: number;
  powerups: number;
  explosiveKills: number;
  barrels: number;
}

export interface EngineOptions {
  threat?: Threat;
  research?: number;
  wingmen?: readonly AgentId[];
  sector?: DistrictId;
  onMapRequest?: () => void;
  playlist?: Playlist;
  mod?: ModId;
  initialWeapon?: WeaponId;
  agent: string;
  sound: boolean;
  mobile: boolean;
  fx: boolean;
  fxCanvas?: HTMLCanvasElement | null;
  onSnapshot: (s: HudSnapshot) => void;
  onEnd: (r: GameResult) => void;
  onPauseRequest: () => void;
}

interface Wall {
  x: number;
  y: number;
  w: number;
  h: number;
}

type DamageSource = "bullet" | "blast" | "crush" | "melee" | "mutation";

interface Entity {
  downUntil: number;
  revive: number;
  recovered: boolean;
  invuln: number;
  volleys: number;
  shotAt: number;
  heat: number;
  id: number;
  name: string;
  color: string;
  isBot: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kx: number;
  ky: number;
  r: number;
  angle: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  alive: boolean;
  weapon: WeaponId;
  mag: number;
  nextShot: number;
  reloadStart: number;
  reloadEnd: number;
  kills: number;
  hitFlash: number;
  thinkAt: number;
  targetId: number;
  strafe: number;
  preferred: number;
  skill: number;
  wanderAngle: number;
  goalX: number;
  goalY: number;
  grenadeAt: number;
  buffs: Partial<Record<PowerId, number>>;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dmg: number;
  owner: number;
  color: string;
  dist: number;
  range: number;
  pierce: number;
  hit: Set<number>;
  rocket: boolean;
}

interface Grenade {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  fuse: number;
  owner: number;
  spin: number;
}

interface Barrel {
  x: number;
  y: number;
  r: number;
  hp: number;
  alive: boolean;
}

interface PendingBlast {
  at: number;
  x: number;
  y: number;
  radius: number;
  dmg: number;
  owner: number;
  kind: "grenade" | "barrel" | "rocket";
}

interface Blast {
  x: number;
  y: number;
  r: number;
  life: number;
  max: number;
  color: string;
}

interface Loot {
  x: number;
  y: number;
  kind: "weapon" | "health" | "shield" | "grenade";
  weapon?: WeaponId;
  taken: boolean;
  bob: number;
}

interface PowerPickup {
  x: number;
  y: number;
  id: PowerId;
  taken: boolean;
  bob: number;
}

interface SupplyDrop {
  x: number;
  y: number;
  landAt: number;
  landed: boolean;
}

/** kind: 0 normal · 1 additive glow · 2 smoke · 3 debris */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  kind: 0 | 1 | 2 | 3;
  drag: number;
  grow: number;
}

interface FloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  max: number;
  size: number;
}

interface FeedInternal extends FeedItem {
  t: number;
}

const ZONE_PHASES = [
  { hold: 15, shrink: 13, radius: 1020, dps: 2 },
  { hold: 12, shrink: 12, radius: 760, dps: 4 },
  { hold: 10, shrink: 11, radius: 520, dps: 6 },
  { hold: 9, shrink: 10, radius: 320, dps: 9 },
  { hold: 8, shrink: 9, radius: 150, dps: 14 },
  { hold: 8, shrink: 10, radius: 50, dps: 18 },
  { hold: 6, shrink: 10, radius: 8, dps: 32 },
];

const WALLS: Wall[] = [
  { x: 420, y: 300, w: 250, h: 42 },
  { x: 1530, y: 300, w: 250, h: 42 },
  { x: 420, y: 1058, w: 250, h: 42 },
  { x: 1530, y: 1058, w: 250, h: 42 },
  { x: 936, y: 552, w: 112, h: 38 },
  { x: 1152, y: 552, w: 112, h: 38 },
  { x: 936, y: 810, w: 112, h: 38 },
  { x: 1152, y: 810, w: 112, h: 38 },
  { x: 842, y: 640, w: 40, h: 120 },
  { x: 1318, y: 640, w: 40, h: 120 },
  { x: 596, y: 676, w: 132, h: 40 },
  { x: 1472, y: 676, w: 132, h: 40 },
  { x: 1032, y: 336, w: 136, h: 38 },
  { x: 1032, y: 1026, w: 136, h: 38 },
  { x: 250, y: 660, w: 40, h: 170 },
  { x: 1910, y: 660, w: 40, h: 170 },
  { x: 706, y: 428, w: 54, h: 54 },
  { x: 1440, y: 428, w: 54, h: 54 },
  { x: 706, y: 918, w: 54, h: 54 },
  { x: 1440, y: 918, w: 54, h: 54 },
  { x: 365, y: 445, w: 130, h: 83 },
  { x: 1645, y: 728, w: 134, h: 92 },
  { x: 850, y: 152, w: 145, h: 96 },
  { x: 1265, y: 1138, w: 144, h: 92 },
  { x: 264, y: 946, w: 85, h: 80 },
  { x: 1800, y: 193, w: 100, h: 87 },
  { x: 92, y: 456, w: 110, h: 92 },
  { x: 1980, y: 890, w: 111, h: 78 },
];

const BARREL_SPOTS: [number, number][] = [
  [690, 372],
  [1510, 372],
  [690, 1030],
  [1510, 1030],
  [1000, 625],
  [1200, 775],
  [560, 760],
  [1640, 640],
  [320, 560],
  [1880, 940],
  [1185, 415],
  [1015, 990],
  [880, 1160],
  [1320, 245],
  [260, 250],
  [1950, 1150],
  [1600, 820],
  [600, 580],
  [621, 614],
  [676, 638],
  [1546, 388],
  [1534, 428],
];

const LOOT_SPAWNS: {
  x: number;
  y: number;
  kind: Loot["kind"];
  weapon?: WeaponId;
}[] = [
  { x: 1100, y: 700, kind: "weapon", weapon: "smg" },
  { x: 758, y: 480, kind: "weapon", weapon: "shotgun" },
  { x: 1436, y: 480, kind: "weapon", weapon: "smg" },
  { x: 758, y: 940, kind: "weapon", weapon: "rail" },
  { x: 1436, y: 940, kind: "weapon", weapon: "shotgun" },
  { x: 352, y: 760, kind: "weapon", weapon: "rail" },
  { x: 1848, y: 760, kind: "weapon", weapon: "shotgun" },
  { x: 1100, y: 240, kind: "weapon", weapon: "smg" },
  { x: 1100, y: 1160, kind: "weapon", weapon: "rail" },
  { x: 520, y: 600, kind: "health" },
  { x: 1680, y: 600, kind: "health" },
  { x: 620, y: 880, kind: "health" },
  { x: 1580, y: 880, kind: "health" },
  { x: 1100, y: 460, kind: "health" },
  { x: 400, y: 980, kind: "shield" },
  { x: 1800, y: 980, kind: "shield" },
  { x: 1100, y: 960, kind: "shield" },
  { x: 900, y: 700, kind: "shield" },
  { x: 1300, y: 700, kind: "shield" },
  { x: 1100, y: 120, kind: "shield" },
  { x: 480, y: 420, kind: "grenade" },
  { x: 1720, y: 420, kind: "grenade" },
  { x: 480, y: 1180, kind: "grenade" },
  { x: 1720, y: 1180, kind: "grenade" },
];

const POWER_SPAWNS: [number, number, PowerId][] = [
  [1100, 640, "overdrive"],
  [560, 1000, "haste"],
  [1640, 400, "rapid"],
  [1640, 1000, "fortify"],
  [560, 400, "vampire"],
];

const AGENT_MAP: Record<string, AgentDef> = AGENTS.reduce(
  (acc, a) => ({ ...acc, [a.id]: a }),
  {} as Record<string, AgentDef>,
);

const MAX_GRENADES = 4;
const GRENADE_RADIUS = 135;
const BARREL_RADIUS = 150;
const ROCKET_RADIUS = 115;

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const dist = (ax: number, ay: number, bx: number, by: number) =>
  Math.hypot(ax - bx, ay - by);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

function circleRect(x: number, y: number, r: number, w: Wall) {
  const cx = clamp(x, w.x, w.x + w.w);
  const cy = clamp(y, w.y, w.y + w.h);
  return (x - cx) * (x - cx) + (y - cy) * (y - cy) < r * r;
}

function pointInWall(x: number, y: number, walls = WALLS) {
  for (const w of walls)
    if (x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h) return true;
  return false;
}

export class GameEngine {
  private world = { ...FIELD };
  private run: ExpeditionRun | null = null;
  private threat: Threat = 1;
  private personalElims = 0;
  private crewIds: AgentId[] = ["vyper", "ghost", "nova"];
  private formation: "close" | "spread" = "close";
  private nav: FieldNavigation;
  private squadPulseAt = 0;
  private medicPulseAt = 0;
  private apexPulseAt = 0;
  private arcCount = 0;
  private phoenixSpent = new Set<AgentId>();
  private waypoint: { x: number; y: number; name: string } | null = null;
  private relays = DISTRICTS.map((d) => ({
    x: d.x + 30,
    y: d.y + 34,
    claimed: false,
    progress: 0,
  }));
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private opts: EngineOptions;
  private ro?: ResizeObserver;
  private raf = 0;
  private last = 0;
  private lastPub = 0;
  private endTimer = 0;
  private destroyed = false;

  private scene: HTMLCanvasElement | null = null;
  private playlist: Playlist;
  private mod: ModId;
  private walls: Wall[];
  private kick = { x: 0, y: 0, vx: 0, vy: 0 };
  private hitStop = 0;
  private charged = 0;
  private cycleTried = false;
  private roundsFired = 0;
  private roundsHit = 0;
  private hitToneAt = -1;
  private glints: {
    x: number;
    y: number;
    ex: number;
    ey: number;
    t: number;
    color: string;
  }[] = [];
  private agent: AgentDef;
  private player: Entity;
  private entities: Entity[] = [];
  private bullets: Bullet[] = [];
  private grenades: Grenade[] = [];
  private barrels: Barrel[] = [];
  private pending: PendingBlast[] = [];
  private blasts: Blast[] = [];
  private loot: Loot[] = [];
  private powers: PowerPickup[] = [];
  private drop: SupplyDrop | null = null;
  private particles: Particle[] = [];
  private texts: FloatText[] = [];
  private feed: FeedInternal[] = [];

  private keys = new Set<string>();
  private mouse = { x: 0, y: 0 };
  private touch = { x: 0, y: 0 };
  private firing = false;
  private bufferedShot = -1;
  private lastDamageAt = -10;
  private autoAim: boolean;
  private sound: boolean;
  private audio: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private shootSoundAt = 0;

  private decal: HTMLCanvasElement | null = null;
  private dctx: CanvasRenderingContext2D | null = null;
  private decalFadeAt = 0;

  private fxCanvas: HTMLCanvasElement | null;
  private fx: PostFX | null = null;
  private fxEnabled: boolean;
  private waves = new Float32Array(16);
  private hurt = 0;
  private flash = 0;
  private storm = 0;

  private cam = { x: 0, y: 0 };
  private zoom = 1;
  private dpr = 1;
  private cw = 1200;
  private ch = 800;
  private t = 0;
  private phase: "drop" | "live" | "over" = "drop";
  private paused = false;
  private shake = 0;
  private damage = 0;
  private spree = 0;
  private bestSpree = 0;
  private lastKillAt = -99;
  private placement = 0;
  private idc = 1;
  private feedId = 1;
  private announceId = 1;
  private announceItem: Announce | null = null;
  private announceAt = -99;

  private playerGrenades = 2;
  private grenadeReadyAt = 0;
  private dashUntil = 0;
  private dashReadyAt = 0;
  private dashHits = new Set<number>();
  private hitMarker = { x: 0, y: 0, t: -9, kill: false };

  private nextPowerAt = 16;
  private nextDropAt = 24;
  private chainCount = 0;
  private lastBarrelAt = -9;

  private stats = { powerups: 0, explosiveKills: 0, barrels: 0 };

  private zone = {
    x: this.world.w / 2,
    y: this.world.h / 2,
    r: 1300,
    startR: 1300,
    targetR: ZONE_PHASES[0].radius,
    idx: 0,
    step: "hold" as "hold" | "shrink",
    timer: ZONE_PHASES[0].hold,
  };

  constructor(canvas: HTMLCanvasElement, opts: EngineOptions) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D unavailable");
    this.ctx = ctx;
    this.opts = opts;
    this.playlist = opts.playlist ?? "survival";
    this.mod = opts.mod ?? "standard";
    this.world = this.playlist === "range" ? { ...BAY } : { ...FIELD };
    this.threat = opts.threat ?? 1;
    this.run =
      this.playlist === "squad"
        ? new ExpeditionRun(Math.floor(Math.random() * 0xffffffff))
        : null;
    if (this.run)
      this.run.rerolls = 1 + Math.min(2, Math.floor((opts.research ?? 0) / 4));
    this.zone.x = this.world.w / 2;
    this.zone.y = this.world.h / 2;
    if (this.run) {
      this.zone.x += (this.run.roll() - 0.5) * 520;
      this.zone.y += (this.run.roll() - 0.5) * 300;
    }
    this.zone.r = 2700;
    this.zone.startR = 2700;
    this.zone.targetR = 2040;
    this.crewIds = [
      (AGENT_MAP[opts.agent] ?? AGENTS[0]).id,
      ...wingmates(opts.agent, opts.wingmen),
    ];
    this.walls =
      this.playlist === "range"
        ? [
            { x: 620, y: 360, w: 970, h: 44 },
            { x: 620, y: 400, w: 36, h: 610 },
            { x: 1554, y: 400, w: 36, h: 610 },
            { x: 670, y: 1000, w: 260, h: 36 },
            { x: 1290, y: 1000, w: 260, h: 36 },
          ]
        : [
            ...WALLS.map((w) => ({ ...w, x: w.x * 2, y: w.y * 2 })),
            ...sectorWalls(),
          ];
    this.nav = new FieldNavigation(this.world.w, this.world.h, this.walls);
    this.scene = arenaSurface(this.playlist, this.walls);
    void loadMaterials().then(() => {
      if (!this.destroyed) this.scene = arenaSurface(this.playlist, this.walls);
    });
    this.agent = AGENT_MAP[opts.agent] ?? AGENTS[0];
    this.sound = opts.sound;
    this.autoAim = opts.mobile;
    this.fxCanvas = opts.fxCanvas ?? null;
    this.fxEnabled = opts.fx;

    this.barrels = (this.playlist === "range" ? [] : BARREL_SPOTS).map(
      ([x, y]) => ({ x: x * 2, y: y * 2, r: 17, hp: 34, alive: true }),
    );
    if (this.playlist !== "range") {
      for (const d of DISTRICTS)
        for (const [dx, dy] of [
          [-97, 71],
          [-40, 104],
          [27, 92],
        ])
          this.barrels.push({
            x: d.x + dx,
            y: d.y + dy,
            r: 17,
            hp: 34,
            alive: true,
          });
      this.barrels = this.barrels.filter(
        (b) => !this.walls.some((w) => circleRect(b.x, b.y, 17, w)),
      );
    }
    this.player = this.spawnPlayer();
    this.entities = [this.player];
    this.spawnBots();
    this.loot = LOOT_SPAWNS.map((l, i) => ({
      ...l,
      x: l.x * 2,
      y: l.y * 2,
      taken: false,
      bob: i * 0.7,
    }));
    this.powers = POWER_SPAWNS.map(([x, y, id], i) => ({
      x: x * 2,
      y: y * 2,
      id,
      taken: false,
      bob: i * 1.3,
    }));

    if (this.playlist !== "range") {
      for (const d of DISTRICTS) {
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5,
            pt = this.freeNear(
              d.x + Math.cos(a) * 150,
              d.y + Math.sin(a) * 150,
            );
          this.loot.push({
            ...pt,
            kind:
              i === 0
                ? "weapon"
                : i === 1
                  ? "grenade"
                  : i === 2
                    ? "shield"
                    : "health",
            weapon: pick<WeaponId>(["smg", "rail", "shotgun"]),
            taken: false,
            bob: i,
          });
        }
      }
      for (const l of [...this.loot, ...this.powers])
        Object.assign(l, this.freeNear(l.x, l.y));
      this.relays = this.relays.map((r) => ({
        ...r,
        ...this.freeNear(r.x, r.y),
      }));
    }
    if (this.run) this.assembleSquads(opts.sector ?? "canopy");
    if (this.playlist === "blitz") {
      this.player.weapon = "smg";
      this.player.mag = WEAPONS.smg.mag;
      this.zone.r = 2330;
      this.zone.startR = 2330;
      this.zone.idx = 1;
      this.zone.timer = 6;
      this.zone.targetR = 1520;
      this.nextDropAt = 12;
    }
    if (this.playlist === "range") {
      this.player.x = 1100;
      this.player.y = 850;
      this.player.angle = -Math.PI / 2;
      this.entities = this.entities.slice(0, 6);
      this.entities.slice(1).forEach((e, i) => {
        e.name = `ECHO 0${i + 1}`;
        e.x = 840 + i * 127;
        e.y = 650 + (i % 2) * 52;
        e.hp = e.maxHp = 90;
        e.shield = 0;
        e.color = "#93e0dd";
      });
      this.loot = [];
      this.powers = [];
      this.zone.r = 2500;
      this.zone.targetR = 2500;
      this.player.weapon = opts.initialWeapon ?? "smg";
      this.player.mag = WEAPONS[this.player.weapon].mag;
    }
    if (typeof document !== "undefined") {
      const d = document.createElement("canvas");
      d.width = this.world.w / 2;
      d.height = this.world.h / 2;
      const dctx = d.getContext("2d");
      if (dctx) {
        dctx.scale(0.5, 0.5);
        this.decal = d;
        this.dctx = dctx;
      }
    }

    this.bind();
    if (this.fxEnabled) this.enableFx();
    this.resize();
    this.applyFxVisibility();
    this.mouse.x = this.cw / 2;
    this.mouse.y = this.ch / 2;
    this.cam.x = this.player.x - this.cw / this.zoom / 2;
    this.cam.y = this.player.y - this.ch / this.zoom / 2;
    this.clampCamera();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
    this.publish();
  }

  /* ----------------------- Expedition: teams, roles, drafts ----------------------- */
  private friendly(a: number, b: number) {
    return (
      !!this.run && a >= 0 && b >= 0 && Math.floor(a / 3) === Math.floor(b / 3)
    );
  }
  private teamCount() {
    return new Set(
      this.entities.filter((e) => e.alive).map((e) => Math.floor(e.id / 3)),
    ).size;
  }
  private freeNear(x: number, y: number) {
    for (let n = 0; n < 125; n++) {
      const a = n * 2.399963,
        rr = n ? Math.sqrt(n) * 16 : 0;
      const px = clamp(x + Math.cos(a) * rr, 50, this.world.w - 50),
        py = clamp(y + Math.sin(a) * rr, 50, this.world.h - 50);
      if (
        !this.walls.some((w) => circleRect(px, py, 25, w)) &&
        !this.barrels.some((b) => b.alive && dist(b.x, b.y, px, py) < 48)
      )
        return { x: px, y: py };
    }
    return this.findSpawn();
  }
  private assembleSquads(sector: DistrictId) {
    const run = this.run!,
      site = districtById(sector);
    const others = run.shuffle(DISTRICTS.filter((d) => d.id !== sector));
    const anchors = [
      site,
      ...others,
      { x: 2200 + (run.roll() - 0.5) * 300, y: 1380 },
      {
        x: clamp(site.x + (site.x < 2200 ? 620 : -620), 280, 4120),
        y: clamp(site.y + 330, 290, 2500),
      },
    ];
    for (let t = 0; t < 8; t++) {
      const anchor = anchors[t],
        theta = run.roll() * Math.PI * 2;
      for (let j = 0; j < 3; j++) {
        const e = this.entities[t * 3 + j],
          a = theta + j * 2.094;
        Object.assign(
          e,
          this.freeNear(
            anchor.x + Math.cos(a) * (j === 0 ? 24 : 84),
            anchor.y + Math.sin(a) * (j === 0 ? 24 : 84),
          ),
        );
        e.color =
          t === 0
            ? SPECIALISTS[this.crewIds[j]].color
            : BOT_COLORS[t % BOT_COLORS.length];
        if (t === 0) {
          if (j === 0) {
            e.weapon = "smg";
            e.mag = WEAPONS.smg.mag;
            continue;
          }
          const id = this.crewIds[j];
          e.name = id.toUpperCase();
          e.weapon = SPECIALISTS[id].weapon;
          e.mag = WEAPONS[e.weapon].mag;
          e.maxHp = e.hp = id === "brute" ? 155 : 105;
          e.maxShield = e.shield = id === "nova" ? 65 : 45;
          e.skill = id === "ghost" ? 0.9 : 0.75;
          e.preferred = id === "ghost" ? 400 : 180;
        } else {
          e.maxHp = Math.round(e.maxHp * THREATS[this.threat].health);
          e.hp = e.maxHp;
          e.mag = WEAPONS[e.weapon].mag;
          e.nextShot = this.t + rand(0.5, 1.2);
        }
      }
    }
    // Each district has a real pickup cluster and a one-use scan relay.
    run.sectors.add(site.id);
  }
  private beam(
    from: { x: number; y: number },
    to: { x: number; y: number },
    color: string,
  ) {
    this.glints.push({
      x: from.x,
      y: from.y,
      ex: to.x,
      ey: to.y,
      t: this.t,
      color,
    });
  }
  private reviveUnit(e: Entity, full = false) {
    e.alive = true;
    e.hp = e.maxHp * (full ? 1 : 0.55);
    e.shield = full ? e.maxShield : Math.min(20, e.maxShield);
    e.downUntil = 0;
    e.revive = 0;
    e.recovered = true;
    e.invuln = this.t + 2;
    e.kx = 0;
    e.ky = 0;
    e.mag = WEAPONS[e.weapon].mag;
    e.reloadEnd = 0;
    if (this.run) this.run.revives++;
    this.blasts.push({
      x: e.x,
      y: e.y,
      r: 58,
      max: 0.5,
      life: 0.5,
      color: "#9edfc2",
    });
    this.pushFeed(e.name, "BACK IN FORMATION", "#a9dfbd", "system");
  }
  private updateWing(e: Entity, dt: number) {
    const squad = this.entities.slice(0, 3),
      down = squad.find((x) => !x.alive && x.downUntil > this.t);
    const anchor = this.player.alive
      ? this.player
      : (squad.find((x) => x.alive) ?? e);
    const offset = this.formation === "close" ? 73 : 156;
    let goal = {
      x: anchor.x + Math.cos(anchor.angle + (e.id === 1 ? 2.4 : -2.4)) * offset,
      y: anchor.y + Math.sin(anchor.angle + (e.id === 1 ? 2.4 : -2.4)) * offset,
    };
    if (this.waypoint && anchor.alive) {
      const dd =
        dist(anchor.x, anchor.y, this.waypoint.x, this.waypoint.y) || 1;
      const nx = (this.waypoint.x - anchor.x) / dd,
        ny = (this.waypoint.y - anchor.y) / dd;
      const side = e.id === 1 ? 1 : -1;
      goal = {
        x:
          anchor.x +
          nx * Math.min(dd, offset * 1.5) -
          ny * side * offset * 0.65,
        y:
          anchor.y +
          ny * Math.min(dd, offset * 1.5) +
          nx * side * offset * 0.65,
      };
    }
    if (down) goal = { x: down.x, y: down.y };
    const outside = dist(e.x, e.y, this.zone.x, this.zone.y) > this.zone.r - 35;
    if (outside && !down) goal = { x: this.zone.x, y: this.zone.y };
    if (this.t >= e.thinkAt) {
      e.thinkAt = this.t + 0.2;
      const nearby = this.nearestEnemy(
        e,
        this.crewIds[e.id] === "ghost" ? 1100 : 860,
      );
      e.targetId = nearby?.id ?? -1;
    }
    const target = this.entities[e.targetId];
    const d = dist(e.x, e.y, goal.x, goal.y);
    if (!anchor.isBot && !outside && !down && target?.alive && d < 95) {
      goal = {
        x: goal.x + Math.sin(this.t * 0.9 + e.id) * 34,
        y: goal.y + Math.cos(this.t * 0.85 + e.id) * 28,
      };
    }
    const way = this.nav.steer(e.id, e, goal, this.t),
      dx = way.x - e.x,
      dy = way.y - e.y,
      dl = Math.hypot(dx, dy) || 1;
    let sp = (d > 320 ? 345 : 264) * (this.run?.has("haste") ? 1.25 : 1);
    sp *= Math.min(1, d / 42);
    if (down && d < 62) sp = 0;
    e.vx = (dx / dl) * sp;
    e.vy = (dy / dl) * sp;
    this.moveEntity(e, e.vx * dt, e.vy * dt);
    if (target?.alive) {
      const dd = dist(e.x, e.y, target.x, target.y);
      e.angle =
        Math.atan2(
          target.y + target.vy * 0.1 - e.y,
          target.x + target.vx * 0.1 - e.x,
        ) +
        Math.sin(this.t * 6 + e.id) * 0.045;
      if (dd < WEAPONS[e.weapon].range * 0.94 && !(down && d < 78))
        this.tryShoot(e);
    } else if (d > 35) e.angle = Math.atan2(dy, dx);
    if (e.mag <= 0 && e.reloadEnd <= 0) this.beginReload(e);
  }
  private updateExpedition(dt: number) {
    const run = this.run!,
      crew = this.entities.slice(0, 3);
    for (const e of crew) {
      if (e.alive || !e.downUntil) continue;
      if (this.t >= e.downUntil) {
        e.downUntil = 0;
        e.revive = 0;
        this.pushFeed(e.name, "SIGNAL LOST", "#c3a795", "system");
        continue;
      }
      const helper = crew.find((h) => h.alive && dist(h.x, h.y, e.x, e.y) < 86);
      if (helper) {
        e.revive += dt / 2.25;
        if (e.revive >= 1) this.reviveUnit(e);
      } else e.revive = Math.max(0, e.revive - dt * 0.2);
    }
    if (
      !this.player.alive &&
      this.player.downUntil === 0 &&
      crew.some((x) => x.alive)
    )
      this.takeCommand();
    const d = districtAt(this.player.x, this.player.y);
    if (this.player.alive && !run.sectors.has(d.id)) {
      run.sectors.add(d.id);
      run.flux += 15;
      this.pushFeed(
        d.name.toUpperCase(),
        "+15 EXPLORATION FLUX",
        "#c9e7a2",
        "system",
      );
    }
    if (this.player.alive)
      for (const r of this.relays) {
        if (r.claimed) continue;
        const active = dist(this.player.x, this.player.y, r.x, r.y) < 87;
        r.progress = clamp(r.progress + (active ? dt / 1.4 : -dt * 0.35), 0, 1);
        if (r.progress >= 1) {
          r.claimed = true;
          run.flux += 38;
          this.announce(
            "RELAY SYNCHRONIZED",
            "+38 Flux · squad shields restored",
            "#bfa3ef",
          );
          crew.filter((e) => e.alive).forEach((e) => (e.shield = e.maxShield));
          this.beep(450, 0.17, "triangle", 0.032, 400);
        }
      }
    if (this.t > this.medicPulseAt) {
      this.medicPulseAt = this.t + 8;
      const medic = crew.find(
        (e) => e.alive && e.id > 0 && this.crewIds[e.id] === "nova",
      );
      if (medic)
        for (const e of crew)
          if (
            e.alive &&
            e.hp < e.maxHp &&
            dist(e.x, e.y, medic.x, medic.y) < 390
          ) {
            e.hp = Math.min(e.maxHp, e.hp + 8);
            this.beam(medic, e, "#b4e9c6");
          }
    }
    const cooldown = run.resonance("synapse") ? 0.75 : 1;
    if (run.has("lifeline") && this.t >= this.squadPulseAt) {
      this.squadPulseAt = this.t + 4 * cooldown;
      crew
        .filter((e) => e.alive)
        .forEach((e) => {
          e.hp = Math.min(e.maxHp, e.hp + 8);
          this.emit(e.x, e.y, 0, -15, 0.6, 3, "#ace8c2", 1);
        });
    }
    if (run.apex && run.apex !== "phoenix" && this.t >= this.apexPulseAt) {
      const lead = crew.find((e) => e.alive);
      if (lead) {
        const orbital = run.apex === "orbital";
        const victims = this.entities
          .filter(
            (e) =>
              e.alive &&
              e.id >= 3 &&
              dist(e.x, e.y, lead.x, lead.y) < (orbital ? 850 : 620),
          )
          .sort(
            (a, b) =>
              dist(a.x, a.y, lead.x, lead.y) - dist(b.x, b.y, lead.x, lead.y),
          )
          .slice(0, orbital ? 3 : 4);
        if (victims.length) {
          this.apexPulseAt = this.t + (orbital ? 7 : 4) * cooldown;
          victims.forEach((v, i) => {
            this.beam(
              orbital
                ? { x: v.x - 30, y: v.y - 250 }
                : i
                  ? victims[i - 1]
                  : lead,
              v,
              orbital ? "#ffc17d" : "#c498fa",
            );
            this.blasts.push({
              x: v.x,
              y: v.y,
              r: orbital ? 105 : 60,
              life: 0.55,
              max: 0.55,
              color: orbital ? "#ffc17d" : "#c29df0",
            });
            this.applyDamage(v, orbital ? 70 : 30, lead.id, "mutation");
          });
          if (orbital) this.boom(0.06, 0.3);
          else this.beep(720, 0.13, "triangle", 0.025, -500);
        }
      }
    }
    // Flux time is simulation time; neither pause nor drafting advances it.
    const teams = this.teamCount();
    if (teams < 2 || !crew.some((e) => e.alive)) return;
    run.tick(dt, teams, this.zone.idx + 1);
    if (run.draft) {
      this.firing = false;
      this.bufferedShot = -1;
      this.keys.clear();
      this.setMove(0, 0);
      this.publish();
    }
    if (
      this.waypoint &&
      dist(this.player.x, this.player.y, this.waypoint.x, this.waypoint.y) < 90
    )
      this.waypoint = null;
  }
  chooseMutation(id: MutationId) {
    if (
      !this.run ||
      this.paused ||
      this.phase !== "live" ||
      !this.run.choose(id)
    )
      return false;
    const m = MUTATIONS[id],
      family = BRANCHES[m.family];
    if (id === "aegis")
      this.entities.slice(0, 3).forEach((e) => {
        e.maxShield += 45;
        if (e.alive) e.shield = e.maxShield;
      });
    if (id === "phoenix")
      this.entities.slice(0, 3).forEach((e) => {
        if (!e.alive) this.reviveUnit(e, true);
        else {
          e.hp = e.maxHp;
          e.shield = e.maxShield;
        }
      });
    this.announce(
      m.name.toUpperCase(),
      this.run.resonance(m.family)
        ? family.label + " resonance active"
        : m.stat,
      family.color,
    );
    this.beep(420, 0.15, "triangle", 0.04, 450);
    this.keys.clear();
    this.firing = false;
    this.setMove(0, 0);
    this.last = performance.now();
    this.publish();
    return true;
  }
  rerollMutation() {
    if (this.paused || !this.run?.reroll()) return false;
    this.beep(390, 0.1, "triangle", 0.025, 140);
    this.publish();
    return true;
  }
  toggleFormation() {
    if (!this.run || this.paused || this.run.draft || this.phase !== "live")
      return;
    this.formation = this.formation === "close" ? "spread" : "close";
    this.pushFeed(
      "ECHO SQUAD",
      this.formation === "close" ? "RALLY CLOSE" : "SPREAD FORMATION",
      "#c7ef9c",
      "system",
    );
    this.publish();
  }
  markSector(id: DistrictId) {
    const d = districtById(id);
    this.waypoint = { x: d.x, y: d.y, name: d.name };
    this.pushFeed("WAYPOINT", d.name.toUpperCase(), "#d2f8a1", "system");
    this.publish();
  }
  private takeCommand() {
    const next = this.entities.slice(1, 3).find((e) => e.alive);
    if (!next) return;
    const old = this.crewIds[0];
    this.crewIds[0] = this.crewIds[next.id];
    this.crewIds[next.id] = old;
    const p = this.player,
      fallen = {
        x: p.x,
        y: p.y,
        maxHp: p.maxHp,
        maxShield: p.maxShield,
        kills: p.kills,
        weapon: p.weapon,
        color: p.color,
      };
    Object.assign(p, {
      kills: next.kills,
      alive: true,
      x: next.x,
      y: next.y,
      hp: next.hp,
      maxHp: next.maxHp,
      shield: next.shield,
      maxShield: next.maxShield,
      weapon: next.weapon,
      mag: next.mag,
      color: next.color,
      invuln: this.t + 1.5,
      revive: 0,
      downUntil: 0,
      recovered: true,
      reloadEnd: 0,
    });
    Object.assign(next, fallen);
    next.alive = false;
    next.hp = 0;
    next.downUntil = 0;
    next.name = old.toUpperCase();
    this.agent = AGENT_MAP[this.crewIds[0]];
    this.announce(
      "COMMAND TRANSFER",
      this.agent.name + " is your new squad leader",
      "#b7ddb1",
    );
  }
  private expeditionSnapshot(): NonNullable<HudSnapshot["expedition"]> {
    const r = this.run!;
    return {
      seed: r.seed,
      flux: Math.floor(r.flux),
      target: r.need,
      build: [...r.build],
      draft: r.draft,
      rerolls: r.rerolls,
      squads: this.teamCount(),
      teamKills: r.squadKills,
      formation: this.formation,
      revives: r.revives,
      apex: r.apex,
      sectorCount: r.sectors.size,
      relays: this.relays.map((v) => ({ ...v })),
      crew: this.entities
        .slice(0, 3)
        .map((e) => ({
          id: e.id,
          agent: this.crewIds[e.id],
          name: this.crewIds[e.id].toUpperCase(),
          hp: Math.max(0, Math.ceil(e.hp)),
          maxHp: e.maxHp,
          alive: e.alive,
          down: Math.max(0, e.downUntil - this.t),
          revive: e.revive,
        })),
    };
  }
  private renderRelays() {
    const c = this.ctx;
    if (this.run) {
      for (const r of this.relays) {
        if (
          Math.abs(r.x - this.cam.x - this.cw / this.zoom / 2) >
            this.cw / this.zoom / 2 + 100 ||
          Math.abs(r.y - this.cam.y - this.ch / this.zoom / 2) >
            this.ch / this.zoom / 2 + 100
        )
          continue;
        c.save();
        c.translate(r.x, r.y);
        c.strokeStyle = r.claimed ? "#92aba177" : "#c4a5ef99";
        c.lineWidth = 1.6;
        c.setLineDash([5, 7]);
        c.beginPath();
        c.arc(0, 0, 84, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = "#2d2838";
        c.strokeStyle = r.claimed ? "#78987a" : "#c5a0f0";
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          i ? c.lineTo(Math.cos(a) * 18, Math.sin(a) * 14) : c.moveTo(18, 0);
        }
        c.closePath();
        c.fill();
        c.stroke();
        c.translate(0, -8 + Math.sin(this.t * 2) * 2);
        c.shadowColor = "#c298f8";
        c.shadowBlur = r.claimed ? 0 : 14;
        c.fillStyle = r.claimed ? "#697b6a" : "#c4a0ef";
        c.beginPath();
        c.moveTo(0, -17);
        c.lineTo(9, -3);
        c.lineTo(0, 9);
        c.lineTo(-9, -3);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = "#ffffff4d";
        c.beginPath();
        c.moveTo(0, -17);
        c.lineTo(0, 9);
        c.lineTo(-9, -3);
        c.fill();
        c.font = "700 10px 'Barlow Condensed',sans-serif";
        c.fillStyle = "#e7e2f0";
        c.textAlign = "center";
        c.fillText(
          r.claimed
            ? "SYNCED"
            : r.progress > 0
              ? `UPLINK ${Math.round(r.progress * 100)}%`
              : "FLUX RELAY",
          0,
          -27,
        );
        if (r.progress > 0 && !r.claimed) {
          c.strokeStyle = "#d9bdfc";
          c.lineWidth = 3;
          c.beginPath();
          c.arc(
            0,
            7,
            23,
            -Math.PI / 2,
            -Math.PI / 2 + r.progress * Math.PI * 2,
          );
          c.stroke();
        }
        c.restore();
      }
      for (const e of this.entities.slice(0, 3)) {
        if (e.alive || e.downUntil <= this.t) continue;
        c.save();
        c.translate(e.x, e.y);
        c.fillStyle = "#343023";
        c.strokeStyle = "#ecd09a";
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(0, 0, 16, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = "#e7c789";
        c.fillRect(-6, -2, 12, 4);
        c.fillRect(-2, -6, 4, 12);
        c.font = "700 11px 'Barlow Condensed',sans-serif";
        c.textAlign = "center";
        c.fillText(`REVIVE ${this.crewIds[e.id].toUpperCase()}`, 0, -24);
        if (e.revive > 0) {
          c.strokeStyle = "#bcf48d";
          c.lineWidth = 4;
          c.beginPath();
          c.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + e.revive * Math.PI * 2);
          c.stroke();
        }
        c.restore();
      }
    }
    if (this.waypoint) {
      c.save();
      c.translate(this.waypoint.x, this.waypoint.y);
      c.strokeStyle = "#c6f69b";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -25);
      c.lineTo(10, -15);
      c.lineTo(0, 0);
      c.lineTo(-10, -15);
      c.closePath();
      c.stroke();
      c.fillStyle = "#d2edb6";
      c.font = "700 12px 'Barlow Condensed',sans-serif";
      c.textAlign = "center";
      c.fillText(this.waypoint.name.toUpperCase(), 0, -32);
      c.restore();
    }
  }

  /* ------------------------------------------------------------------ setup */

  private baseEntity(): Omit<
    Entity,
    "id" | "name" | "color" | "isBot" | "x" | "y"
  > {
    return {
      downUntil: 0,
      revive: 0,
      recovered: false,
      invuln: 0,
      volleys: 0,
      vx: 0,
      vy: 0,
      shotAt: -10,
      heat: 0,
      kx: 0,
      ky: 0,
      r: 17,
      angle: 0,
      hp: 100,
      maxHp: 100,
      shield: 0,
      maxShield: 1,
      alive: true,
      weapon: "pistol",
      mag: 12,
      nextShot: 0,
      reloadStart: 0,
      reloadEnd: 0,
      kills: 0,
      hitFlash: 0,
      thinkAt: 0,
      targetId: -1,
      strafe: 1,
      preferred: 260,
      skill: 1,
      wanderAngle: 0,
      goalX: NaN,
      goalY: NaN,
      grenadeAt: 0,
      buffs: {},
    };
  }

  private spawnPlayer(): Entity {
    const spawn = this.findSpawn();
    const maxHp = this.agent.id === "brute" ? 130 : 100;
    const maxShield = this.agent.id === "nova" ? 100 : 65;
    return {
      ...this.baseEntity(),
      id: 0,
      name: "YOU",
      color: this.agent.color,
      isBot: false,
      x: spawn.x,
      y: spawn.y,
      r: 18,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      weapon: "pistol",
      mag: WEAPONS.pistol.mag,
    };
  }

  private spawnBots() {
    const weapons: WeaponId[] = [
      "smg",
      "shotgun",
      "rail",
      "pistol",
      "smg",
      "shotgun",
    ];
    for (let i = 0; i < 23; i++) {
      const spawn = this.findSpawn();
      const hp = Math.round(rand(112, 138));
      const shield = Math.random() < 0.45 ? Math.round(rand(20, 50)) : 0;
      this.entities.push({
        ...this.baseEntity(),
        id: this.idc++,
        name: BOT_NAMES[i % BOT_NAMES.length],
        color: BOT_COLORS[i % BOT_COLORS.length],
        isBot: true,
        x: spawn.x,
        y: spawn.y,
        angle: rand(0, Math.PI * 2),
        hp,
        maxHp: hp,
        shield,
        maxShield: shield || 1,
        weapon: pick(weapons),
        mag: 30,
        nextShot: rand(0.5, 2),
        thinkAt: rand(0, 0.5),
        strafe: Math.random() < 0.5 ? -1 : 1,
        preferred: rand(170, 390),
        skill: rand(0.4, 0.95),
        wanderAngle: rand(0, Math.PI * 2),
        grenadeAt: rand(18, 32),
      });
    }
  }

  private findSpawn() {
    for (let i = 0; i < 160; i++) {
      const x = rand(140, this.world.w - 140);
      const y = rand(140, this.world.h - 140);
      if (this.entities.some((e) => e.alive && dist(e.x, e.y, x, y) < 110))
        continue;
      if (this.walls.some((w) => circleRect(x, y, 34, w))) continue;
      if (this.barrels.some((b) => dist(b.x, b.y, x, y) < 60)) continue;
      return { x, y };
    }
    return {
      x: rand(300, this.world.w - 300),
      y: rand(300, this.world.h - 300),
    };
  }

  private randomPointInZone(scale: number) {
    for (let i = 0; i < 60; i++) {
      const a = rand(0, Math.PI * 2);
      const r = Math.sqrt(Math.random()) * this.zone.r * scale;
      const x = clamp(this.zone.x + Math.cos(a) * r, 80, this.world.w - 80);
      const y = clamp(this.zone.y + Math.sin(a) * r, 80, this.world.h - 80);
      if (this.walls.some((w) => circleRect(x, y, 40, w))) continue;
      if (this.barrels.some((b) => b.alive && dist(b.x, b.y, x, y) < 50))
        continue;
      return { x, y };
    }
    return { x: this.zone.x, y: this.zone.y };
  }

  /* ------------------------------------------------------------------ input */

  private bind() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("blur", this.onBlur);
    this.canvas.addEventListener("mousemove", this.onMouseMove);
    this.canvas.addEventListener("mousedown", this.onMouseDown);
    this.canvas.addEventListener("contextmenu", this.onContext);
    if (typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.canvas.parentElement ?? this.canvas);
    } else {
      window.addEventListener("resize", this.resize);
    }
  }

  private unbind() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("blur", this.onBlur);
    window.removeEventListener("resize", this.resize);
    this.canvas.removeEventListener("mousemove", this.onMouseMove);
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    this.canvas.removeEventListener("contextmenu", this.onContext);
    this.ro?.disconnect();
  }

  private onContext = (e: Event) => e.preventDefault();

  private onKeyDown = (e: KeyboardEvent) => {
    const modal = (e.target as HTMLElement | null)?.closest?.("dialog");
    if (modal && e.key.toLowerCase() !== "m") return;
    const k = e.key.toLowerCase();
    if (
      [
        "w",
        "a",
        "s",
        "d",
        " ",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(k)
    ) {
      e.preventDefault();
    }
    if (this.run?.draft) {
      if (!this.paused && !e.repeat && /^[1-3]$/.test(k)) {
        e.preventDefault();
        const card = this.run.draft.cards[Number(k) - 1];
        if (card) this.chooseMutation(card);
      }
      if (k !== "escape") return;
    }
    if (
      k === "m" &&
      !this.run?.draft &&
      !e.repeat &&
      this.phase === "live" &&
      this.playlist !== "range"
    ) {
      e.preventDefault();
      this.opts.onMapRequest?.();
      return;
    }
    if (this.paused && k !== "escape") return;
    if (k === "v" && !e.repeat) this.toggleFormation();
    if (this.playlist === "range" && !e.repeat && /^[1-5]$/.test(k))
      this.equipRangeWeapon(WEAPON_IDS[Number(k) - 1]);
    this.keys.add(k);
    if (k === "escape" && !e.repeat) {
      e.preventDefault();
      this.opts.onPauseRequest();
    }
    if ((k === "shift" || k === " ") && !e.repeat) this.dash();
    if ((k === "g" || k === "q") && !e.repeat) this.throwGrenade();
    if (k === "r" && !e.repeat) this.startReload();
    if (this.sound && !this.audio) this.ensureAudio();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onBlur = () => {
    this.keys.clear();
    this.firing = false;
    this.setMove(0, 0);
    if (!this.paused && !this.run?.draft && this.phase === "live") {
      this.setPaused(true);
      this.opts.onPauseRequest();
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.paused || this.run?.draft || this.phase === "over") return;
    this.onMouseMove(e);
    this.ensureAudio();
    if (e.button === 2) {
      this.throwGrenade();
      return;
    }
    if (e.button !== 0) return;
    this.firing = true;
    this.bufferedShot = this.t + 0.14;
    if (!this.autoAim && this.phase === "live") {
      this.player.angle = Math.atan2(
        this.cam.y + this.mouse.y / this.zoom - this.player.y,
        this.cam.x + this.mouse.x / this.zoom - this.player.x,
      );
      this.tryShoot(this.player);
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.firing = false;
  };

  setMove(x: number, y: number) {
    this.touch.x = clamp(x, -1, 1);
    this.touch.y = clamp(y, -1, 1);
  }

  setFiring(v: boolean) {
    this.firing = v && !this.run?.draft && !this.paused;
    if (v) this.ensureAudio();
  }

  setTouchMode(v: boolean) {
    this.autoAim = v;
    this.opts.mobile = v;
  }

  setPaused(v: boolean) {
    if (v) {
      this.keys.clear();
      this.firing = false;
      this.setMove(0, 0);
    }
    this.paused = v;
    if (!v) this.last = performance.now();
  }

  equipRangeWeapon(id: WeaponId) {
    if (this.playlist !== "range" || !WEAPONS[id] || this.paused) return;
    this.player.weapon = id;
    this.player.mag = WEAPONS[id].mag;
    this.player.reloadEnd = 0;
    this.player.reloadStart = 0;
    this.player.heat = 0;
    this.charged = 0;
    this.player.nextShot = this.t + 0.12;
    if (this.audio && this.sound) mechanism(this.audio, "latch");
    this.publish();
  }

  setSound(v: boolean) {
    this.sound = v;
  }

  setFx(v: boolean) {
    this.fxEnabled = v;
    if (v && !this.fx) {
      this.enableFx();
      this.resize();
    }
    this.applyFxVisibility();
  }

  private enableFx() {
    if (!this.fxCanvas || this.fx) return;
    this.fx = PostFX.create(this.fxCanvas);
  }

  private applyFxVisibility() {
    const active = !!this.fx && this.fxEnabled && !this.fx.lost;
    if (this.fxCanvas) this.fxCanvas.style.display = active ? "block" : "none";
    this.canvas.style.opacity = active ? "0" : "1";
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.endTimer);
    this.unbind();
    this.fx?.destroy();
    this.fx = null;
    this.audio?.close().catch(() => {});
    this.audio = null;
  }

  /* ------------------------------------------------------------------ audio */

  private ensureAudio() {
    if (!this.sound) return;
    if (!this.audio) {
      try {
        this.audio = new AudioContext();
      } catch {
        this.audio = null;
        return;
      }
    }
    if (this.audio.state === "suspended") this.audio.resume().catch(() => {});
  }

  private beep(
    freq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    slide = 0,
    delay = 0,
  ) {
    if (!this.sound) return;
    this.ensureAudio();
    const ac = this.audio;
    if (!ac) return;
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide)
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, freq + slide),
        start + dur,
      );
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private boom(vol: number, dur = 0.7) {
    if (!this.sound || vol <= 0.002) return;
    this.ensureAudio();
    const ac = this.audio;
    if (!ac) return;
    if (!this.noise) {
      const len = Math.floor(ac.sampleRate * 1.2);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    const src = ac.createBufferSource();
    src.buffer = this.noise;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(90, ac.currentTime + dur);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
    src.stop(ac.currentTime + dur + 0.05);
    this.beep(70, dur * 0.8, "sine", vol * 0.9, -30);
  }

  /* ------------------------------------------------------------------- loop */

  private loop = (now: number) => {
    if (this.destroyed) return;
    const elapsed = Math.max(0, Math.min((now - this.last) / 1000, 0.15));
    this.last = now;
    if (!this.paused && !this.run?.draft) {
      // Bounded substeps keep input, springs and projectile collisions stable
      // without slowing the clock on a 20–30 Hz display.
      const steps = Math.max(1, Math.ceil(elapsed * 60));
      for (let i = 0; i < steps; i++) {
        let dt = elapsed / steps;
        if (this.hitStop > 0) {
          this.hitStop -= dt;
          dt *= 0.24;
        }
        if (this.phase !== "over") this.update(dt);
        else this.updateAmbient(dt);
      }
    }
    this.render();
    if (now - this.lastPub > 100) {
      this.lastPub = now;
      this.publish();
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    if (this.run?.draft || this.paused) return;
    this.t += dt;
    this.decayScreenFx(dt);
    if (this.t - this.lastKillAt > 5) this.spree = 0;

    if (this.phase === "drop") {
      this.updateCamera(dt);
      this.updateParticles(dt);
      if (this.t >= (this.playlist === "range" ? 1 : 2.5)) this.phase = "live";
      return;
    }

    if (this.playlist === "range") {
      this.playerGrenades = MAX_GRENADES;
      this.entities.slice(1).forEach((e, i) => {
        if (!e.alive && this.t > e.thinkAt) {
          e.alive = true;
          e.hp = e.maxHp;
          e.shield = 0;
          e.kx = 0;
          e.ky = 0;
        }
        e.x = 838 + i * 127 + Math.sin(this.t * (0.85 + i * 0.13) + i) * 32;
        e.y = 666 + (i % 2) * 58 + Math.cos(this.t * 0.55 + i) * 15;
        e.vx = 0;
        e.vy = 0;
      });
    } else {
      this.updateZone(
        dt *
          (this.playlist === "blitz"
            ? 2.1
            : this.run
              ? THREATS[this.threat].storm
              : 1),
      );
      this.updateSpawns();
    }
    this.updateReloads();
    if (this.run) {
      this.updateExpedition(dt);
      if (this.run.draft || this.phase === "over") return;
    }
    this.updatePlayer(dt);
    for (const e of this.entities) {
      if (!e.alive) continue;
      e.heat = Math.max(0, e.heat - dt * 0.75);
      if (e.isBot && this.playlist !== "range") {
        if (this.run && e.id < 3) this.updateWing(e, dt);
        else this.updateBot(e, dt);
      }
      this.applyKnockback(e, dt);
      this.applyZoneDamage(e, dt);
    }
    this.updateBullets(dt);
    this.updateGrenades(dt);
    this.updatePending();
    this.updateDrop();
    this.updateLoot();
    this.updateParticles(dt);
    this.updateBarrelsAmbient(dt);
    this.separateBodies();
    if (this.playlist !== "range") this.checkMatchEnd();
    this.updateCamera(dt);
    this.fadeDecals();
  }

  private updateAmbient(dt: number) {
    this.t += dt;
    this.decayScreenFx(dt);
    this.updateParticles(dt);
  }

  private decayScreenFx(dt: number) {
    this.kick.vx += (-223 * this.kick.x - 23 * this.kick.vx) * dt;
    this.kick.vy += (-223 * this.kick.y - 23 * this.kick.vy) * dt;
    this.kick.x += this.kick.vx * dt;
    this.kick.y += this.kick.vy * dt;
    this.glints = this.glints.filter((g) => this.t - g.t < 0.16);
    this.shake *= Math.pow(0.0015, dt);
    if (this.shake < 0.2) this.shake = 0;
    this.hurt = Math.max(0, this.hurt - dt * 2.4);
    this.flash = Math.max(0, this.flash - dt * 3.2);
    const outside =
      this.player.alive &&
      dist(this.player.x, this.player.y, this.zone.x, this.zone.y) >
        this.zone.r;
    this.storm += ((outside ? 1 : 0) - this.storm) * Math.min(1, dt * 4);
    for (const b of this.blasts) b.life -= dt;
    this.blasts = this.blasts.filter((b) => b.life > 0);
  }

  /* ----------------------------------------------------------------- helpers */

  private has(e: Entity, id: PowerId) {
    return (e.buffs[id] ?? 0) > this.t;
  }

  private emit(
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    color: string,
    kind: Particle["kind"] = 0,
    drag = 0.94,
    grow = 0,
  ) {
    if (this.particles.length > 900) this.particles.shift();
    this.particles.push({
      x,
      y,
      vx,
      vy,
      life,
      max: life,
      size,
      color,
      kind,
      drag,
      grow,
    });
  }

  private announce(title: string, sub: string, color: string) {
    this.announceItem = { id: this.announceId++, title, sub, color };
    this.announceAt = this.t;
  }

  private pushFeed(
    name: string,
    target: string,
    color: string,
    kind: FeedItem["kind"],
  ) {
    const item: FeedInternal = {
      id: this.feedId++,
      name,
      text: `${name}  ▸  ${target}`,
      color,
      kind,
      t: this.t,
    };
    this.feed.unshift(item);
    if (this.feed.length > 8) this.feed.pop();
  }

  private nearestEnemy(from: Entity, maxDist: number) {
    let best: Entity | null = null;
    let bestD = maxDist;
    for (const e of this.entities) {
      if (!e.alive || e.id === from.id || this.friendly(from.id, e.id))
        continue;
      const d = dist(from.x, from.y, e.x, e.y);
      if (this.has(e, "phantom") && d > 170) continue;
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private moveEntity(e: Entity, dx: number, dy: number) {
    const ok = (nx: number, ny: number) => {
      for (const w of this.walls) if (circleRect(nx, ny, e.r, w)) return false;
      for (const b of this.barrels) {
        if (!b.alive) continue;
        const dn = dist(nx, ny, b.x, b.y);
        if (dn < e.r + b.r && dn < dist(e.x, e.y, b.x, b.y)) return false;
      }
      return true;
    };
    const tryX = clamp(e.x + dx, e.r + 8, this.world.w - e.r - 8);
    if (ok(tryX, e.y)) e.x = tryX;
    const tryY = clamp(e.y + dy, e.r + 8, this.world.h - e.r - 8);
    if (ok(e.x, tryY)) e.y = tryY;
  }

  private applyKnockback(e: Entity, dt: number) {
    if (Math.abs(e.kx) < 2 && Math.abs(e.ky) < 2) {
      e.kx = 0;
      e.ky = 0;
      return;
    }
    this.moveEntity(e, e.kx * dt, e.ky * dt);
    const decay = Math.max(0, 1 - dt * 7.5);
    e.kx *= decay;
    e.ky *= decay;
  }

  /* ------------------------------------------------------------------ player */

  private updatePlayer(dt: number) {
    const p = this.player;
    if (!p.alive) {
      if (this.run && p.downUntil > this.t && p.revive < 0.1) {
        let x =
            Number(this.keys.has("d") || this.keys.has("arrowright")) -
            Number(this.keys.has("a") || this.keys.has("arrowleft")) +
            this.touch.x,
          y =
            Number(this.keys.has("s") || this.keys.has("arrowdown")) -
            Number(this.keys.has("w") || this.keys.has("arrowup")) +
            this.touch.y;
        const n = Math.max(1, Math.hypot(x, y));
        this.moveEntity(p, (x / n) * 52 * dt, (y / n) * 52 * dt);
      }
      return;
    }
    if (
      this.t - this.lastDamageAt > 5.5 &&
      p.shield < p.maxShield &&
      dist(p.x, p.y, this.zone.x, this.zone.y) < this.zone.r
    )
      p.shield = Math.min(p.maxShield, p.shield + dt * 6);

    let mx = 0;
    let my = 0;
    if (this.keys.has("w") || this.keys.has("arrowup")) my -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) my += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft")) mx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) mx += 1;
    mx += this.touch.x;
    my += this.touch.y;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    const dashing = this.t < this.dashUntil;
    if (dashing && len < 0.05) {
      mx = Math.cos(p.angle);
      my = Math.sin(p.angle);
    }
    const speed =
      250 *
      (this.agent.id === "vyper" ? 1.08 : 1) *
      (this.has(p, "haste") ? 1.4 : 1) *
      (dashing ? 2.7 : 1) *
      (this.run?.has("haste") ? 1.25 : 1);
    if (len > 0.05 || dashing)
      this.moveEntity(p, mx * speed * dt, my * speed * dt);
    p.vx = mx * speed;
    p.vy = my * speed;

    if (dashing) {
      if (Math.random() < 0.8) {
        this.emit(
          p.x + rand(-6, 6),
          p.y + rand(-6, 6),
          -mx * 40,
          -my * 40,
          0.28,
          rand(5, 9),
          this.agent.color,
          1,
          0.9,
        );
      }
      if (this.agent.id === "brute") {
        for (const e of this.entities) {
          if (
            !e.alive ||
            !e.isBot ||
            this.friendly(0, e.id) ||
            this.dashHits.has(e.id)
          )
            continue;
          const d = dist(p.x, p.y, e.x, e.y);
          if (d < p.r + e.r + 10) {
            this.dashHits.add(e.id);
            const nx = (e.x - p.x) / (d || 1);
            const ny = (e.y - p.y) / (d || 1);
            this.applyDamage(e, 22, p.id, "melee", nx * 900, ny * 900);
            this.shake = Math.min(16, this.shake + 6);
            this.beep(110, 0.12, "square", 0.04, -40);
          }
        }
      }
    }

    if (this.has(p, "haste") && len > 0.1 && Math.random() < 0.45) {
      this.emit(
        p.x - mx * 14,
        p.y - my * 14,
        0,
        0,
        0.35,
        4,
        POWERUPS.haste.color,
        1,
      );
    }

    const target = this.nearestEnemy(p, 900);
    if (this.autoAim && target) {
      p.angle = Math.atan2(target.y - p.y, target.x - p.x);
      if (
        (this.firing || this.t < this.bufferedShot) &&
        dist(p.x, p.y, target.x, target.y) < WEAPONS[p.weapon].range * 0.95
      ) {
        this.tryShoot(p);
      }
    } else {
      const wx = this.cam.x + this.mouse.x / this.zoom;
      const wy = this.cam.y + this.mouse.y / this.zoom;
      const desired = this.autoAim ? p.angle : Math.atan2(wy - p.y, wx - p.x);
      let diff = desired - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += diff * Math.min(1, dt * 42);
      if (this.firing || this.t < this.bufferedShot) this.tryShoot(p);
    }

    if (p.mag <= 0 && p.reloadEnd <= 0) this.beginReload(p);
  }

  dash() {
    if (
      this.phase !== "live" ||
      this.paused ||
      this.run?.draft ||
      !this.player.alive
    )
      return;
    if (this.t < this.dashReadyAt) return;
    this.dashUntil = this.t + 0.22;
    this.dashReadyAt =
      this.t +
      2.1 *
        (this.agent.id === "vyper" ? 0.8 : 1) *
        (this.run?.has("haste") ? 0.7 : 1);
    this.dashHits.clear();
    this.beep(300, 0.16, "sine", 0.03, 420);
    for (let i = 0; i < 14; i++) {
      const a = rand(0, Math.PI * 2);
      this.emit(
        this.player.x,
        this.player.y,
        Math.cos(a) * rand(50, 240),
        Math.sin(a) * rand(50, 240),
        0.32,
        rand(2, 4),
        this.agent.color,
        1,
      );
    }
  }

  throwGrenade() {
    const p = this.player;
    if (this.phase !== "live" || this.paused || this.run?.draft || !p.alive)
      return;
    if (this.playerGrenades <= 0 || this.t < this.grenadeReadyAt) {
      if (this.playerGrenades <= 0) this.beep(160, 0.08, "square", 0.02, -40);
      return;
    }
    let tx: number;
    let ty: number;
    if (this.autoAim) {
      const target = this.nearestEnemy(p, 520);
      if (target) {
        tx = target.x + target.vx * 0.5;
        ty = target.y + target.vy * 0.5;
      } else {
        tx = p.x + Math.cos(p.angle) * 320;
        ty = p.y + Math.sin(p.angle) * 320;
      }
    } else {
      tx = this.cam.x + this.mouse.x / this.zoom;
      ty = this.cam.y + this.mouse.y / this.zoom;
    }
    this.launchGrenade(p, tx, ty);
    this.playerGrenades -= 1;
    this.grenadeReadyAt = this.t + 0.6;
    this.beep(420, 0.1, "triangle", 0.03, -160);
  }

  private launchGrenade(e: Entity, tx: number, ty: number) {
    const dx = tx - e.x;
    const dy = ty - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(d, 500);
    const air = 0.74;
    const nx = dx / d;
    const ny = dy / d;
    this.grenades.push({
      x: e.x + nx * (e.r + 6),
      y: e.y + ny * (e.r + 6),
      vx: (nx * reach) / air,
      vy: (ny * reach) / air,
      z: 6,
      vz: 260,
      fuse: 1.3,
      owner: e.id,
      spin: rand(0, Math.PI * 2),
    });
  }

  /* -------------------------------------------------------------------- bots */

  private updateBot(bot: Entity, dt: number) {
    if (this.t > bot.thinkAt) {
      bot.thinkAt = this.t + rand(0.18, 0.4);
      const playerDist = dist(bot.x, bot.y, this.player.x, this.player.y);
      const focused = this.entities.filter(
        (e) => e.isBot && e.alive && e.targetId === this.player.id,
      ).length;
      const playerHidden = this.has(this.player, "phantom") && playerDist > 170;
      const mayTargetPlayer =
        this.t > 8 && this.player.alive && focused < 2 && !playerHidden;
      let target: Entity | null = null;
      if (bot.id % 7 === 0 && mayTargetPlayer && playerDist < 1250) {
        target = this.player;
      } else {
        let bestD = 880;
        for (const e of this.entities) {
          if (!e.alive || e.id === bot.id || this.friendly(bot.id, e.id))
            continue;
          if (e.id === this.player.id && !mayTargetPlayer) continue;
          const d = dist(bot.x, bot.y, e.x, e.y);
          if (e.isBot && this.has(e, "phantom") && d > 170) continue;
          if (d < bestD) {
            bestD = d;
            target = e;
          }
        }
      }
      bot.targetId = target ? target.id : -1;
      if (Math.random() < 0.35) bot.strafe *= -1;
      bot.wanderAngle += rand(-1.2, 1.2);

      bot.goalX = NaN;
      bot.goalY = NaN;
      if (!target || dist(bot.x, bot.y, target.x, target.y) > 520) {
        if (
          this.drop &&
          dist(bot.x, bot.y, this.drop.x, this.drop.y) < 950 &&
          bot.id % 2 === 0
        ) {
          bot.goalX = this.drop.x;
          bot.goalY = this.drop.y;
        } else {
          let best = 480;
          for (const pw of this.powers) {
            if (pw.taken) continue;
            const d = dist(bot.x, bot.y, pw.x, pw.y);
            if (d < best) {
              best = d;
              bot.goalX = pw.x;
              bot.goalY = pw.y;
            }
          }
        }
      }

      if (target && this.t > bot.grenadeAt) {
        const d = dist(bot.x, bot.y, target.x, target.y);
        if (d > 170 && d < 460 && Math.random() < 0.22) {
          this.launchGrenade(
            bot,
            target.x + target.vx * 0.55,
            target.y + target.vy * 0.55,
          );
          bot.grenadeAt = this.t + rand(8, 15);
        }
      }
    }

    let mx = 0;
    let my = 0;
    const zoneDist = dist(bot.x, bot.y, this.zone.x, this.zone.y);
    const outside = zoneDist > this.zone.r - 70;
    const target =
      bot.targetId >= 0
        ? this.entities.find((e) => e.id === bot.targetId && e.alive)
        : undefined;

    if (outside) {
      const toCx = this.zone.x - bot.x;
      const toCy = this.zone.y - bot.y;
      const l = Math.hypot(toCx, toCy) || 1;
      mx = toCx / l;
      my = toCy / l;
      bot.angle = Math.atan2(toCy, toCx);
    } else if (
      !Number.isNaN(bot.goalX) &&
      (!target || dist(bot.x, bot.y, target.x, target.y) > 520)
    ) {
      const dx = bot.goalX - bot.x;
      const dy = bot.goalY - bot.y;
      const l = Math.hypot(dx, dy) || 1;
      mx = dx / l;
      my = dy / l;
      bot.angle = Math.atan2(dy, dx);
      if (
        target &&
        dist(bot.x, bot.y, target.x, target.y) < WEAPONS[bot.weapon].range * 0.8
      ) {
        bot.angle = Math.atan2(target.y - bot.y, target.x - bot.x);
        this.tryShoot(bot);
      }
    } else if (target) {
      const dx = target.x - bot.x;
      const dy = target.y - bot.y;
      const d = Math.hypot(dx, dy) || 1;
      const fleeing = bot.hp < bot.maxHp * 0.3;
      const forward = fleeing ? -1 : d > bot.preferred ? 1 : -0.8;
      const px = -dy / d;
      const py = dx / d;
      mx = (dx / d) * forward + px * bot.strafe * (fleeing ? 0.4 : 0.8);
      my = (dy / d) * forward + py * bot.strafe * (fleeing ? 0.4 : 0.8);
      const lead = (d / WEAPONS[bot.weapon].speed) * bot.skill;
      const aim = Math.atan2(
        target.y + target.vy * lead - bot.y,
        target.x + target.vx * lead - bot.x,
      );
      const jitter = (1 - bot.skill) * 0.5 + 0.015;
      const playerPenalty = target.id === this.player.id ? 1.35 : 1;
      bot.angle =
        aim + rand(-jitter, jitter) * (fleeing ? 2 : 1) * playerPenalty;
      if (!fleeing && d < WEAPONS[bot.weapon].range * 0.9) this.tryShoot(bot);
    } else {
      mx = Math.cos(bot.wanderAngle) * 0.6;
      my = Math.sin(bot.wanderAngle) * 0.6;
    }

    // dodge live grenades
    for (const g of this.grenades) {
      if (g.owner === bot.id || g.fuse > 1.0) continue;
      const d = dist(bot.x, bot.y, g.x, g.y);
      if (d < GRENADE_RADIUS + 20) {
        mx += ((bot.x - g.x) / (d || 1)) * 1.8 * bot.skill;
        my += ((bot.y - g.y) / (d || 1)) * 1.8 * bot.skill;
      }
    }
    const ml = Math.hypot(mx, my);
    if (ml > 1) {
      mx /= ml;
      my /= ml;
    }

    if (this.run) {
      const anchor = this.entities
        .slice(Math.floor(bot.id / 3) * 3, Math.floor(bot.id / 3) * 3 + 3)
        .find((e) => e.alive);
      let goal: { x: number; y: number } | null = outside ? this.zone : null;
      if (
        !goal &&
        anchor &&
        anchor.id !== bot.id &&
        dist(bot.x, bot.y, anchor.x, anchor.y) > 230
      )
        goal = anchor;
      if (!goal && !target) {
        if (!Number.isFinite(bot.goalX))
          goal = {
            x: this.zone.x + Math.sin(this.t * 0.12 + bot.id) * 460,
            y: this.zone.y + Math.cos(this.t * 0.09 + bot.id) * 380,
          };
      }
      if (goal) {
        const pos = this.nav.steer(bot.id, bot, goal, this.t),
          dx = pos.x - bot.x,
          dy = pos.y - bot.y,
          l = Math.hypot(dx, dy) || 1;
        mx = dx / l;
        my = dy / l;
      }
    }
    const speed = (178 + bot.skill * 46) * (this.has(bot, "haste") ? 1.35 : 1);
    this.moveEntity(bot, mx * speed * dt, my * speed * dt);
    bot.vx = mx * speed;
    bot.vy = my * speed;
    if (bot.mag <= 0 && bot.reloadEnd <= 0) this.beginReload(bot);
  }

  /* ----------------------------------------------------------------- weapons */

  private beginReload(e: Entity) {
    const def = WEAPONS[e.weapon];
    if (e.reloadEnd > 0) return;
    e.reloadStart = this.t;
    e.reloadEnd =
      this.t +
      (def.reload / 1000) *
        (this.has(e, "rapid") ? 0.6 : 1) *
        (e.isBot ? 1 : MODS[this.mod].reload) *
        (this.run?.has("echo") && e.id < 3 ? 0.65 : 1);
    if (!e.isBot) {
      this.cycleTried = false;
      if (this.audio && this.sound) mechanism(this.audio, "release");
    }
  }

  private updateReloads() {
    for (const e of this.entities) {
      if (!e.alive || e.reloadEnd <= 0) continue;
      if (this.t >= e.reloadEnd) {
        e.mag = WEAPONS[e.weapon].mag;
        e.reloadEnd = 0;
        e.reloadStart = 0;
        if (!e.isBot && this.audio && this.sound)
          mechanism(this.audio, "latch");
      }
    }
  }

  startReload() {
    const p = this.player;
    if (!p.alive || this.paused || this.run?.draft || this.phase !== "live")
      return;
    if (this.t < p.reloadEnd) {
      if (this.cycleTried) return;
      const at =
        (this.t - p.reloadStart) / Math.max(0.01, p.reloadEnd - p.reloadStart);
      this.cycleTried = true;
      if (at >= 0.5 && at <= 0.74) {
        p.mag = WEAPONS[p.weapon].mag;
        p.reloadEnd = 0;
        p.reloadStart = 0;
        p.heat = 0;
        this.charged = 3;
        if (this.audio && this.sound) mechanism(this.audio, "perfect");
        this.pushFeed(
          "PERFECT CYCLE",
          "3 STABILIZED SHOTS",
          "#c8ff3e",
          "pickup",
        );
        this.texts.push({
          x: p.x,
          y: p.y - 44,
          text: "PERFECT CYCLE",
          color: "#cefa81",
          life: 1.05,
          max: 1.05,
          size: 13,
        });
      } else {
        this.pushFeed("CYCLE MISSED", "RELOAD CONTINUES", "#e3ba81", "system");
      }
      this.publish();
      return;
    }
    if (p.mag < WEAPONS[p.weapon].mag) this.beginReload(p);
  }

  private tryShoot(e: Entity) {
    const def = WEAPONS[e.weapon];
    if (!e.alive || this.t < e.nextShot || this.t < e.reloadEnd) return;
    if (e.mag <= 0) {
      this.beginReload(e);
      return;
    }
    const feel = WEAPON_FEEL[e.weapon],
      precision = !e.isBot && this.charged > 0;
    const spread =
      def.spread *
      (e.weapon === "shotgun" ? 1 : 0.5 + e.heat * 1.3) *
      (e.isBot ? 1 : MODS[this.mod].spread) *
      (precision ? 0.35 : 1);
    e.shotAt = this.t;
    e.heat = Math.min(1, e.heat + feel.heat);
    if (!e.isBot) {
      this.bufferedShot = -1;
      this.roundsFired += def.pellets;
      this.charged = Math.max(0, this.charged - 1);
    }
    e.mag -= 1;
    e.volleys++;
    let rate = def.rate / 1000;
    if (e.isBot) rate *= 1.5;
    else if (this.agent.id === "ghost") rate *= 0.88;
    if (this.has(e, "rapid")) rate *= 0.55;
    if (this.run && e.id < 3 && this.run.has("echo")) rate /= 1.15;
    if (this.run && e.isBot && e.id < 3 && this.crewIds[e.id] === "vyper")
      rate /= 1.15;
    e.nextShot = this.t + rate;

    const muzzle = { pistol: 27, smg: 36, shotgun: 40, rail: 49, rpg: 45 }[
      e.weapon
    ];
    const bx = e.x + Math.cos(e.angle) * muzzle;
    const by = e.y + Math.sin(e.angle) * muzzle;
    const pierce =
      !e.isBot && this.agent.id === "ghost" && e.weapon === "rail" ? 1 : 0;
    const color = this.has(e, "overdrive")
      ? POWERUPS.overdrive.color
      : def.color;

    for (let i = 0; i < def.pellets; i++) {
      const a = e.angle + rand(-spread, spread);
      this.bullets.push({
        x: bx,
        y: by,
        vx: Math.cos(a) * def.speed,
        vy: Math.sin(a) * def.speed,
        dmg: def.damage * (e.isBot ? 0.76 : 1),
        owner: e.id,
        color,
        dist: 0,
        range: def.range,
        pierce,
        hit: new Set(),
        rocket: e.weapon === "rpg",
      });
    }

    if (this.run && e.id < 3 && this.run.has("split") && e.volleys % 4 === 0) {
      for (const side of [-1, 1]) {
        const a = e.angle + side * 0.1;
        this.bullets.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * def.speed,
          vy: Math.sin(a) * def.speed,
          dmg: def.damage * 0.65 * (e.isBot ? 0.76 : 1),
          owner: e.id,
          color: "#ffb575",
          dist: 0,
          range: def.range,
          pierce: 0,
          hit: new Set(),
          rocket: false,
        });
        if (!e.isBot) this.roundsFired++;
      }
    }
    // muzzle flash + casings
    for (let i = 0; i < 4; i++) {
      const a = e.angle + rand(-0.5, 0.5);
      this.emit(
        bx,
        by,
        Math.cos(a) * rand(60, 200),
        Math.sin(a) * rand(60, 200),
        0.14,
        rand(2, 4.5),
        color,
        1,
      );
    }
    if (e.weapon !== "rpg") {
      const ca = e.angle + Math.PI / 2 + rand(-0.3, 0.3);
      this.emit(
        e.x,
        e.y,
        Math.cos(ca) * rand(70, 130),
        Math.sin(ca) * rand(70, 130),
        0.5,
        1.6,
        "#e8c66a",
        3,
        0.88,
      );
    }
    if (this.audio && this.sound) {
      const d = dist(e.x, e.y, this.player.x, this.player.y);
      if (!e.isBot || (d < 720 && this.t - this.shootSoundAt > 0.025)) {
        weaponReport(
          this.audio,
          e.weapon,
          e.isBot ? 0.065 * (1 - d / 760) : 0.28,
          (e.x - this.player.x) / 520,
          precision,
        );
        this.shootSoundAt = this.t;
      }
    }
    if (!e.isBot) {
      const impulse =
        feel.kick * MODS[this.mod].recoil * (precision ? 0.6 : 1) * 19;
      this.kick.vx -= Math.cos(e.angle) * impulse;
      this.kick.vy -= Math.sin(e.angle) * impulse;
      this.emit(
        bx,
        by,
        Math.cos(e.angle) * 40,
        Math.sin(e.angle) * 40,
        0.4,
        4,
        "#91988c",
        2,
        0.95,
        10,
      );
    }
    if (!e.isBot) {
      const kick =
        e.weapon === "rail"
          ? 3.4
          : e.weapon === "rpg"
            ? 5
            : e.weapon === "shotgun"
              ? 2.4
              : 0.8;
      this.shake = Math.min(6, this.shake + kick);
    }
  }

  /* ------------------------------------------------------------------ combat */

  private applyDamage(
    target: Entity,
    rawDmg: number,
    ownerId: number,
    source: DamageSource,
    kx = 0,
    ky = 0,
    crit = false,
  ) {
    if (!target.alive || (!target.isBot && this.playlist === "range")) return;
    if (
      this.t < target.invuln ||
      (ownerId !== target.id && this.friendly(ownerId, target.id))
    )
      return;
    const originalShield = target.shield;
    if (!target.isBot && this.t < this.dashUntil && source === "bullet") return;
    const attacker =
      ownerId >= 0 ? this.entities.find((e) => e.id === ownerId) : undefined;
    let dmg = rawDmg;
    if (this.run && attacker && attacker.id < 3 && attacker.id !== target.id) {
      if (this.run.has("kinetic")) dmg *= 1.2;
      if (this.run.resonance("assault")) dmg *= 1.15;
      if (attacker.isBot && target.isBot) dmg *= 1.65;
    }
    if (this.run && target.id < 3 && this.run.resonance("guardian")) dmg *= 0.8;
    if (attacker && this.has(attacker, "overdrive")) dmg *= 1.75;
    if (this.run && attacker && attacker.id >= 3 && target.id < 3)
      dmg *= THREATS[this.threat].damage;
    if (crit) dmg *= 1.8;
    if (attacker?.isBot && !target.isBot)
      dmg *= source === "blast" ? 0.48 : 0.42;
    if (attacker?.isBot && target.isBot) dmg *= source === "blast" ? 0.5 : 0.34;
    if (this.has(target, "fortify")) dmg *= 0.5;

    let remaining = dmg;
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, remaining);
      target.shield -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) target.hp -= remaining;
    if (originalShield > 0 && target.shield <= 0) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        this.emit(
          target.x,
          target.y,
          Math.cos(a) * 170,
          Math.sin(a) * 170,
          0.38,
          3.5,
          "#a3efed",
          1,
        );
      }
      if (ownerId === 0 || !target.isBot) {
        this.texts.push({
          x: target.x,
          y: target.y - 45,
          text: "SHIELD BREAK",
          color: "#a8f1e5",
          life: 0.75,
          max: 0.75,
          size: 11,
        });
        if (this.sound && this.audio) mechanism(this.audio, "shield");
        if (this.fxEnabled) this.hitStop = 0.024;
      }
    } else if (
      ownerId === 0 &&
      this.audio &&
      this.sound &&
      this.t - this.hitToneAt > 0.1
    ) {
      mechanism(this.audio, "hit");
      this.hitToneAt = this.t;
    }
    if (crit && ownerId === 0 && this.fxEnabled) this.hitStop = 0.025;
    target.hitFlash = this.t + 0.1;
    target.kx += kx;
    target.ky += ky;

    if (attacker && attacker.alive && this.has(attacker, "vampire")) {
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + dmg * 0.3);
      if (!attacker.isBot && Math.random() < 0.5) {
        this.emit(
          target.x,
          target.y,
          (attacker.x - target.x) * 1.4,
          (attacker.y - target.y) * 1.4,
          0.5,
          3,
          POWERUPS.vampire.color,
          1,
          0.97,
        );
      }
    }
    if (attacker && !attacker.isBot) {
      this.damage += dmg;
      this.hitMarker = { x: target.x, y: target.y, t: this.t, kill: false };
    }
    if (!target.isBot) {
      this.lastDamageAt = this.t;
      this.shake = Math.min(16, this.shake + (source === "blast" ? 10 : 5));
      this.hurt = Math.min(1, this.hurt + 0.55);
      this.beep(150, 0.08, "sawtooth", 0.02, -40);
    }

    this.texts.push({
      x: target.x + rand(-10, 10),
      y: target.y - 24,
      text: crit ? `${Math.round(dmg)}!` : String(Math.round(dmg)),
      color: crit ? "#ffd166" : target.isBot ? "#eaf2e8" : "#ff6b6b",
      life: crit ? 0.9 : 0.7,
      max: crit ? 0.9 : 0.7,
      size: crit ? 17 : 13,
    });

    // splatter
    const len = Math.hypot(kx, ky);
    const dirX = len > 0 ? kx / len : rand(-1, 1);
    const dirY = len > 0 ? ky / len : rand(-1, 1);
    this.splat(
      target.x,
      target.y,
      target.color,
      Math.min(14, 5 + dmg * 0.18),
      dirX,
      dirY,
      6,
    );
    for (let i = 0; i < 6; i++) {
      this.emit(
        target.x,
        target.y,
        dirX * rand(60, 220) + rand(-70, 70),
        dirY * rand(60, 220) + rand(-70, 70),
        rand(0.2, 0.45),
        rand(1.5, 3.5),
        i % 2 ? target.color : "#ffffff",
        0,
      );
    }
    if (target.hp <= 0) this.killEntity(target, attacker, source);
    if (
      this.run &&
      attacker &&
      attacker.id < 3 &&
      target.id >= 3 &&
      source === "bullet" &&
      this.run.has("arc") &&
      ++this.arcCount % 3 === 0
    ) {
      const other = this.entities
        .filter(
          (e) =>
            e.alive &&
            e.id >= 3 &&
            e.id !== target.id &&
            dist(e.x, e.y, target.x, target.y) < 260,
        )
        .sort(
          (a, b) =>
            dist(a.x, a.y, target.x, target.y) -
            dist(b.x, b.y, target.x, target.y),
        )[0];
      if (other) {
        this.beam(target, other, "#c29afd");
        this.applyDamage(other, 22, ownerId, "mutation");
      }
    }
  }

  private killEntity(
    target: Entity,
    attacker: Entity | undefined,
    source: DamageSource | "zone",
  ) {
    if (!target.alive) return;
    if (this.run && target.id < 3) {
      if (
        this.run.has("phoenix") &&
        !this.phoenixSpent.has(this.crewIds[target.id])
      ) {
        this.phoenixSpent.add(this.crewIds[target.id]);
        this.reviveUnit(target, true);
        this.announce(
          "PHOENIX PACT",
          "A second life for the fireteam",
          "#a5dbbf",
        );
        return;
      }
      target.alive = false;
      target.hp = 0;
      target.downUntil = target.recovered ? 0 : this.t + 16;
      target.revive = 0;
      this.pushFeed(
        target.name,
        target.downUntil ? "DOWNED · STAY CLOSE TO REVIVE" : "SIGNAL LOST",
        "#e8aa83",
        "system",
      );
      this.publish();
      return;
    }
    target.alive = false;
    target.hp = 0;

    if (attacker?.id === 0 && this.fxEnabled) this.hitStop = 0.042;
    if (this.playlist === "range" && target.isBot) {
      target.thinkAt = this.t + 1.1;
      this.player.kills++;
      this.hitMarker = { x: target.x, y: target.y, t: this.t, kill: true };
      for (let i = 0; i < 18; i++)
        this.emit(
          target.x,
          target.y,
          rand(-180, 180),
          rand(-180, 180),
          0.45,
          2.5,
          "#88f2df",
          1,
        );
      this.texts.push({
        x: target.x,
        y: target.y - 32,
        text: "TARGET DOWN",
        color: "#a0f1dc",
        life: 0.8,
        max: 0.8,
        size: 13,
      });
      return;
    }
    // big splatter burst
    this.splat(target.x, target.y, target.color, 30, 0, 0, 22);
    this.splat(
      target.x + rand(-14, 14),
      target.y + rand(-14, 14),
      target.color,
      18,
      rand(-1, 1),
      rand(-1, 1),
      10,
    );
    for (let i = 0; i < 30; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(80, 360);
      this.emit(
        target.x,
        target.y,
        Math.cos(a) * sp,
        Math.sin(a) * sp,
        rand(0.3, 0.9),
        rand(2, 5.5),
        i % 3 === 0 ? "#ffffff" : target.color,
        i % 4 === 0 ? 1 : 0,
      );
    }
    for (let i = 0; i < 6; i++) {
      this.emit(
        target.x,
        target.y,
        rand(-40, 40),
        rand(-40, 40),
        rand(0.6, 1.1),
        rand(8, 14),
        "#2a2f2c",
        2,
        0.92,
        26,
      );
    }
    this.blasts.push({
      x: target.x,
      y: target.y,
      r: 70,
      life: 0.32,
      max: 0.32,
      color: target.color,
    });
    this.texts.push({
      x: target.x,
      y: target.y - 34,
      text: "ELIMINATED",
      color: "#ffffff",
      life: 1.2,
      max: 1.2,
      size: 16,
    });

    if (!target.isBot) {
      this.shake = 20;
      this.hurt = 1;
      this.finish(false);
      return;
    }
    if (this.run && attacker && attacker.id < 3 && target.id >= 3) {
      this.run.squadKills++;
      this.run.flux += 26;
      if (this.run.has("harvest"))
        this.entities
          .slice(0, 3)
          .filter((e) => e.alive)
          .forEach((e) => {
            e.hp = Math.min(e.maxHp, e.hp + 16);
            e.shield = Math.min(e.maxShield, e.shield + 10);
          });
      if (this.run.has("afterburn")) {
        this.blasts.push({
          x: target.x,
          y: target.y,
          r: 140,
          max: 0.42,
          life: 0.42,
          color: "#f4a06a",
        });
        this.entities
          .filter(
            (e) =>
              e.alive && e.id >= 3 && dist(target.x, target.y, e.x, e.y) < 140,
          )
          .forEach((e) => this.applyDamage(e, 32, attacker.id, "mutation"));
      }
    }
    if (attacker) {
      attacker.kills += 1;
      if (attacker.id === this.player.id) {
        this.personalElims++;
        this.spree = this.t - this.lastKillAt < 4.5 ? this.spree + 1 : 1;
        this.bestSpree = Math.max(this.bestSpree, this.spree);
        this.lastKillAt = this.t;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 14);
        this.hitMarker = { x: target.x, y: target.y, t: this.t, kill: true };
        this.beep(720 + this.spree * 80, 0.12, "triangle", 0.03, 160);
        if (source === "blast") {
          this.stats.explosiveKills += 1;
          this.texts.push({
            x: target.x,
            y: target.y - 76,
            text: "DEMOLISHED",
            color: "#ffd166",
            life: 1.2,
            max: 1.2,
            size: 15,
          });
        }
        this.texts.push({
          x: target.x,
          y: target.y - 58,
          text: this.spree > 1 ? `${this.spree}x STREAK` : "+100",
          color: this.spree > 1 ? "#c8ff3e" : "#dff7a5",
          life: 1.1,
          max: 1.1,
          size: 15,
        });
      }
      this.pushFeed(
        source === "blast" ? `${attacker.name} 💥` : attacker.name,
        target.name,
        attacker.id === this.player.id ? "#c8ff3e" : attacker.color,
        "kill",
      );
    } else if (source === "zone") {
      this.pushFeed("STORM", target.name, "#ff4ecd", "kill");
    }

    if (Math.random() < 0.45) {
      const roll = Math.random();
      this.loot.push({
        x: target.x,
        y: target.y,
        kind:
          roll < 0.35
            ? "weapon"
            : roll < 0.62
              ? "health"
              : roll < 0.84
                ? "shield"
                : "grenade",
        weapon: pick<WeaponId>(["smg", "shotgun", "rail"]),
        taken: false,
        bob: rand(0, 6),
      });
    }
    if (Math.random() < 0.12) {
      this.powers.push({
        x: target.x + rand(-20, 20),
        y: target.y + rand(-20, 20),
        id: pick(POWER_IDS),
        taken: false,
        bob: rand(0, 6),
      });
    }
  }

  private finish(victory: boolean) {
    if (this.phase === "over") return;
    this.phase = "over";
    const alive = this.entities.filter((e) => e.alive).length;
    this.placement = victory ? 1 : this.run ? this.teamCount() + 1 : alive + 1;
    const result: GameResult = {
      placement: this.placement,
      kills: this.run ? this.personalElims : this.player.kills,
      bestSpree: this.bestSpree,
      damage: Math.round(this.damage),
      time: Math.round(this.t - 2.5),
      victory,
      alive,
      total: this.run ? 8 : 24,
      expedition: this.run
        ? {
            threat: this.threat,
            seed: this.run.seed,
            build: [...this.run.build],
            squadKills: this.run.squadKills,
            revives: this.run.revives,
            sectors: this.run.sectors.size,
            apex: this.run.apex,
            members: this.entities
              .slice(0, 3)
              .map((e) => ({
                name: e.name,
                agent: this.crewIds[e.id],
                kills: e.kills,
              })),
          }
        : undefined,
      powerups: this.stats.powerups,
      explosiveKills: this.stats.explosiveKills,
      barrels: this.stats.barrels,
    };
    if (!victory) this.player.alive = false;
    this.beep(
      victory ? 640 : 180,
      victory ? 0.4 : 0.3,
      victory ? "triangle" : "sawtooth",
      0.04,
      victory ? 300 : -100,
    );
    this.endTimer = window.setTimeout(
      () => {
        if (!this.destroyed) this.opts.onEnd(result);
      },
      victory ? 1600 : 1100,
    );
  }

  private checkMatchEnd() {
    if (this.phase !== "live") return;
    const alive = this.entities.filter((e) => e.alive);
    if (this.run) {
      if (!alive.some((e) => e.id < 3)) this.finish(false);
      else if (!alive.some((e) => e.id >= 3)) this.finish(true);
      return;
    }
    if (alive.length === 1 && alive[0].id === this.player.id) this.finish(true);
    if (!this.player.alive) this.finish(false);
  }

  /* -------------------------------------------------------------- explosions */

  private explode(
    x: number,
    y: number,
    radius: number,
    dmg: number,
    owner: number,
    kind: PendingBlast["kind"],
  ) {
    const tint =
      kind === "barrel" ? "#ff8a3d" : kind === "rocket" ? "#ffd166" : "#ff6b3d";
    this.blasts.push({ x, y, r: radius, life: 0.6, max: 0.6, color: tint });

    for (let i = 0; i < 34; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, 420);
      const c = i % 5 === 0 ? "#ffffff" : i % 2 ? "#ffd166" : tint;
      this.emit(
        x,
        y,
        Math.cos(a) * sp,
        Math.sin(a) * sp,
        rand(0.25, 0.65),
        rand(3, 8),
        c,
        1,
        0.9,
      );
    }
    for (let i = 0; i < 16; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(20, 120);
      this.emit(
        x + rand(-20, 20),
        y + rand(-20, 20),
        Math.cos(a) * sp,
        Math.sin(a) * sp,
        rand(0.9, 1.8),
        rand(10, 20),
        i % 2 ? "#3a3532" : "#26292a",
        2,
        0.93,
        34,
      );
    }
    for (let i = 0; i < 14; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(200, 520);
      this.emit(
        x,
        y,
        Math.cos(a) * sp,
        Math.sin(a) * sp,
        rand(0.5, 1),
        rand(2, 3.5),
        kind === "barrel" ? "#7a2c14" : "#1b1f1d",
        3,
        0.9,
      );
    }
    this.scorch(x, y, radius * 0.55);

    for (const e of this.entities) {
      if (!e.alive) continue;
      const d = dist(x, y, e.x, e.y);
      if (d > radius + e.r) continue;
      let dmgScale = 1 - clamp(d / (radius + e.r), 0, 1) * 0.65;
      if (e.id === owner) {
        if (e.isBot) continue;
        dmgScale *= 0.35;
      }
      const nx = (e.x - x) / (d || 1);
      const ny = (e.y - y) / (d || 1);
      this.applyDamage(
        e,
        dmg * dmgScale,
        owner,
        "blast",
        nx * 720 * dmgScale,
        ny * 720 * dmgScale,
      );
    }
    for (const b of this.barrels) {
      if (!b.alive) continue;
      if (dist(x, y, b.x, b.y) < radius + b.r) this.destroyBarrel(b, owner);
    }
    for (const g of this.grenades) {
      const d = dist(x, y, g.x, g.y);
      if (d < radius && d > 1) {
        g.vx += ((g.x - x) / d) * 300;
        g.vy += ((g.y - y) / d) * 300;
      }
    }

    const dp = dist(x, y, this.player.x, this.player.y);
    const near = clamp(1 - dp / 900, 0, 1);
    this.shake = Math.min(26, this.shake + 24 * near);
    this.flash = Math.min(1, this.flash + 0.75 * near);
    this.boom(0.18 * near + 0.02, kind === "barrel" ? 0.9 : 0.7);
  }

  private destroyBarrel(b: Barrel, owner: number) {
    if (!b.alive) return;
    b.alive = false;
    if (owner === this.player.id) this.stats.barrels += 1;
    if (this.t - this.lastBarrelAt < 0.7) {
      this.chainCount += 1;
      if (this.chainCount === 2)
        this.announce("CHAIN REACTION", "Barrels are cooking off", "#ff8a3d");
    } else {
      this.chainCount = 0;
    }
    this.lastBarrelAt = this.t;
    this.pending.push({
      at: this.t + rand(0.06, 0.16),
      x: b.x,
      y: b.y,
      radius: BARREL_RADIUS,
      dmg: 80,
      owner,
      kind: "barrel",
    });
  }

  private updatePending() {
    if (!this.pending.length) return;
    const ready = this.pending.filter((p) => p.at <= this.t);
    if (!ready.length) return;
    this.pending = this.pending.filter((p) => p.at > this.t);
    for (const p of ready)
      this.explode(p.x, p.y, p.radius, p.dmg, p.owner, p.kind);
  }

  private updateBarrelsAmbient(dt: number) {
    // Windborne pollen and hot foundry embers add a separate moving depth layer.
    if (
      this.fxEnabled &&
      this.playlist !== "range" &&
      Math.random() < dt * 10
    ) {
      const x = this.cam.x + rand(0, this.cw / this.zoom),
        y = this.cam.y + rand(0, this.ch / this.zoom);
      this.emit(
        x,
        y,
        this.playlist === "blitz" ? rand(6, 24) : rand(9, 17),
        this.playlist === "blitz" ? rand(-45, -23) : rand(-4, 7),
        rand(1.2, 2.7),
        rand(0.6, 1.4),
        this.playlist === "blitz" ? "#d58944" : "#bbce9f",
        1,
        0.998,
      );
    }
    for (const b of this.barrels) {
      if (!b.alive || b.hp > 20) continue;
      if (Math.random() < dt * 10) {
        this.emit(
          b.x + rand(-5, 5),
          b.y - 6,
          rand(-10, 10),
          rand(-40, -20),
          0.6,
          rand(4, 7),
          "#ff8a3d",
          1,
          0.95,
        );
      }
    }
  }

  private updateGrenades(dt: number) {
    const next: Grenade[] = [];
    for (const g of this.grenades) {
      g.fuse -= dt;
      g.spin += dt * 12;
      if (g.z > 0 || g.vz !== 0) {
        g.vz -= 720 * dt;
        g.z += g.vz * dt;
        if (g.z <= 0) {
          g.z = 0;
          if (Math.abs(g.vz) > 90) {
            g.vz = -g.vz * 0.38;
            g.vx *= 0.55;
            g.vy *= 0.55;
            this.beep(900, 0.03, "square", 0.008);
          } else {
            g.vz = 0;
          }
        }
      } else {
        const decay = Math.max(0, 1 - dt * 6);
        g.vx *= decay;
        g.vy *= decay;
      }
      const nx = g.x + g.vx * dt;
      if (
        (g.z < 22 && pointInWall(nx, g.y, this.walls)) ||
        nx < 20 ||
        nx > this.world.w - 20
      )
        g.vx *= -0.5;
      else g.x = nx;
      const ny = g.y + g.vy * dt;
      if (
        (g.z < 22 && pointInWall(g.x, ny, this.walls)) ||
        ny < 20 ||
        ny > this.world.h - 20
      )
        g.vy *= -0.5;
      else g.y = ny;
      if (Math.random() < 0.5)
        this.emit(g.x, g.y - g.z * 0.6, 0, 0, 0.3, 2.5, "#ff5a3d", 1);
      if (g.fuse <= 0) {
        this.explode(g.x, g.y, GRENADE_RADIUS, 85, g.owner, "grenade");
        continue;
      }
      next.push(g);
    }
    this.grenades = next;
  }

  /* ----------------------------------------------------------------- bullets */

  private updateBullets(dt: number) {
    const next: Bullet[] = [];
    for (const b of this.bullets) {
      let dead = false;
      const oldX = b.x,
        oldY = b.y;
      const travel = Math.hypot(b.vx, b.vy) * dt;
      const steps = Math.max(1, Math.ceil(travel / 10));
      if (b.rocket) {
        this.emit(
          b.x,
          b.y,
          rand(-20, 20),
          rand(-20, 20),
          rand(0.5, 0.9),
          rand(5, 9),
          "#3b3d3c",
          2,
          0.9,
          18,
        );
        this.emit(b.x, b.y, -b.vx * 0.1, -b.vy * 0.1, 0.18, 5, "#ffb347", 1);
      }
      for (let s = 0; s < steps && !dead; s++) {
        b.x += (b.vx * dt) / steps;
        b.y += (b.vy * dt) / steps;
        b.dist += travel / steps;
        if (
          b.x < 20 ||
          b.x > this.world.w - 20 ||
          b.y < 20 ||
          b.y > this.world.h - 20 ||
          pointInWall(b.x, b.y, this.walls)
        ) {
          for (let i = 0; i < 4; i++)
            this.emit(
              b.x,
              b.y,
              rand(-90, 90),
              rand(-90, 90),
              0.25,
              2.2,
              b.color,
              1,
            );
          dead = true;
          break;
        }
        for (const br of this.barrels) {
          if (!br.alive) continue;
          if (dist(b.x, b.y, br.x, br.y) < br.r + 3) {
            br.hp -= b.dmg;
            for (let i = 0; i < 5; i++)
              this.emit(
                b.x,
                b.y,
                rand(-120, 120),
                rand(-120, 120),
                0.3,
                2.5,
                "#ffd166",
                1,
              );
            if (br.hp <= 0 || b.rocket) this.destroyBarrel(br, b.owner);
            dead = true;
            break;
          }
        }
        if (dead) break;
        for (const e of this.entities) {
          if (
            !e.alive ||
            e.id === b.owner ||
            b.hit.has(e.id) ||
            this.friendly(b.owner, e.id)
          )
            continue;
          if (dist(b.x, b.y, e.x, e.y) < e.r + 4) {
            if (b.owner === 0 && b.hit.size === 0) this.roundsHit++;
            b.hit.add(e.id);
            const sp = Math.hypot(b.vx, b.vy) || 1;
            const crit = !b.rocket && Math.random() < 0.12;
            const push = b.rocket ? 0 : Math.min(140, b.dmg * 5);
            this.applyDamage(
              e,
              b.dmg,
              b.owner,
              "bullet",
              (b.vx / sp) * push,
              (b.vy / sp) * push,
              crit,
            );
            if (b.pierce > 0) b.pierce -= 1;
            else dead = true;
            break;
          }
        }
      }
      if (b.dmg > 40 && !b.rocket) {
        this.glints.push({
          x: oldX,
          y: oldY,
          ex: b.x,
          ey: b.y,
          t: this.t,
          color: b.color,
        });
        if (this.glints.length > 96) this.glints.shift();
      }
      if (b.rocket && (dead || b.dist >= b.range)) {
        this.explode(b.x, b.y, ROCKET_RADIUS, 70, b.owner, "rocket");
        continue;
      }
      if (!dead && b.dist < b.range) next.push(b);
    }
    this.bullets = next;
  }

  /* ----------------------------------------------------------- spawns / drops */

  private updateSpawns() {
    if (this.t >= this.nextPowerAt) {
      this.nextPowerAt = this.t + rand(11, 16);
      if (this.powers.filter((p) => !p.taken).length < 7) {
        const pt = this.randomPointInZone(0.75);
        this.powers.push({
          ...pt,
          id: pick(POWER_IDS),
          taken: false,
          bob: rand(0, 6),
        });
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          this.emit(
            pt.x,
            pt.y,
            Math.cos(a) * 120,
            Math.sin(a) * 120,
            0.5,
            3,
            "#ffffff",
            1,
          );
        }
      }
    }
    if (this.t >= this.nextDropAt && !this.drop && this.zone.idx < 5) {
      this.nextDropAt = this.t + rand(28, 34);
      const pt = this.randomPointInZone(0.55);
      this.drop = { x: pt.x, y: pt.y, landAt: this.t + 5, landed: false };
      this.announce(
        "SUPPLY DROP INBOUND",
        "Mythic loot · follow the gold beacon",
        "#ffd166",
      );
      this.pushFeed("SUPPLY DROP", "INBOUND", "#ffd166", "system");
      this.beep(220, 0.5, "sine", 0.03, 220);
    }
  }

  private updateDrop() {
    const d = this.drop;
    if (!d) return;
    if (!d.landed) {
      if (Math.random() < 0.6)
        this.emit(
          d.x + rand(-10, 10),
          d.y + rand(-10, 10),
          0,
          rand(-60, -20),
          0.6,
          3,
          "#ffd166",
          1,
          0.97,
        );
      if (this.t >= d.landAt) {
        d.landed = true;
        for (let i = 0; i < 24; i++) {
          const a = rand(0, Math.PI * 2);
          this.emit(
            d.x,
            d.y,
            Math.cos(a) * rand(120, 300),
            Math.sin(a) * rand(120, 300),
            rand(0.6, 1.2),
            rand(10, 18),
            "#4a4640",
            2,
            0.9,
            20,
          );
        }
        this.blasts.push({
          x: d.x,
          y: d.y,
          r: 90,
          life: 0.4,
          max: 0.4,
          color: "#ffd166",
        });
        for (const e of this.entities) {
          if (!e.alive) continue;
          const dd = dist(d.x, d.y, e.x, e.y);
          if (dd < 48)
            this.applyDamage(
              e,
              60,
              -1,
              "crush",
              ((e.x - d.x) / (dd || 1)) * 600,
              ((e.y - d.y) / (dd || 1)) * 600,
            );
        }
        const near = clamp(
          1 - dist(d.x, d.y, this.player.x, this.player.y) / 900,
          0,
          1,
        );
        this.shake = Math.min(20, this.shake + 12 * near);
        this.boom(0.1 * near + 0.01, 0.5);
      }
      return;
    }
    if (Math.random() < 0.25)
      this.emit(
        d.x + rand(-6, 6),
        d.y - 10,
        rand(-8, 8),
        rand(-50, -30),
        1,
        rand(6, 10),
        "#ffd166",
        2,
        0.97,
        12,
      );
    for (const e of this.entities) {
      if (!e.alive || dist(d.x, d.y, e.x, e.y) > 36) continue;
      // crate cracks open
      const spots = [0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + rand(-0.3, 0.3);
        return { x: d.x + Math.cos(a) * 46, y: d.y + Math.sin(a) * 46 };
      });
      this.loot.push({
        ...spots[0],
        kind: "weapon",
        weapon: Math.random() < 0.7 ? "rpg" : "rail",
        taken: false,
        bob: 0,
      });
      this.loot.push({ ...spots[1], kind: "grenade", taken: false, bob: 1 });
      this.loot.push({ ...spots[2], kind: "shield", taken: false, bob: 2 });
      this.powers.push({
        ...spots[3],
        id: pick(POWER_IDS),
        taken: false,
        bob: 3,
      });
      for (let i = 0; i < 26; i++) {
        const a = rand(0, Math.PI * 2);
        this.emit(
          d.x,
          d.y,
          Math.cos(a) * rand(80, 260),
          Math.sin(a) * rand(80, 260),
          0.6,
          rand(2, 5),
          i % 2 ? "#ffd166" : "#ffffff",
          1,
        );
      }
      this.pushFeed(
        e.isBot ? e.name : "YOU",
        "CRACKED THE DROP",
        "#ffd166",
        "system",
      );
      if (!e.isBot) this.beep(660, 0.2, "triangle", 0.035, 300);
      this.drop = null;
      break;
    }
  }

  /* -------------------------------------------------------------------- loot */

  private grantPower(e: Entity, id: PowerId) {
    const def = POWERUPS[id];
    e.buffs[id] = this.t + def.duration;
    if (id === "fortify") e.shield = e.maxShield;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      this.emit(
        e.x,
        e.y,
        Math.cos(a) * 200,
        Math.sin(a) * 200,
        0.5,
        3.5,
        def.color,
        1,
        0.9,
      );
    }
    if (!e.isBot) {
      this.stats.powerups += 1;
      this.announce(def.name, def.effect, def.color);
      this.beep(523, 0.09, "triangle", 0.03, 0, 0);
      this.beep(659, 0.09, "triangle", 0.03, 0, 0.08);
      this.beep(988, 0.16, "triangle", 0.03, 120, 0.16);
      this.blasts.push({
        x: e.x,
        y: e.y,
        r: 70,
        life: 0.35,
        max: 0.35,
        color: def.color,
      });
    }
  }

  private updateLoot() {
    for (const pw of this.powers) {
      if (pw.taken) continue;
      for (const e of this.entities) {
        if (!e.alive || dist(e.x, e.y, pw.x, pw.y) > 30) continue;
        pw.taken = true;
        this.grantPower(e, pw.id);
        break;
      }
    }
    this.powers = this.powers.filter((p) => !p.taken);

    const p = this.player;
    if (!p.alive) return;
    for (const l of this.loot) {
      if (l.taken || dist(p.x, p.y, l.x, l.y) > 34) continue;
      if (l.kind === "grenade" && this.playerGrenades >= MAX_GRENADES) continue;
      l.taken = true;
      if (l.kind === "weapon" && l.weapon) {
        p.weapon = l.weapon;
        p.mag = WEAPONS[l.weapon].mag;
        p.reloadStart = 0;
        p.reloadEnd = 0;
        this.pushFeed(
          WEAPONS[l.weapon].name,
          "EQUIPPED",
          WEAPONS[l.weapon].color,
          "pickup",
        );
        if (l.weapon === "rpg")
          this.announce(
            "HAVOC LAUNCHER",
            "Mythic rockets · mind the splash",
            "#ffd166",
          );
        this.beep(520, 0.1, "triangle", 0.03, 180);
      } else if (l.kind === "health") {
        const heal = this.agent.id === "nova" ? 45 : 35;
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this.pushFeed(`+${heal} HEALTH`, "PATCHED", "#c8ff3e", "pickup");
        this.beep(440, 0.1, "sine", 0.03, 220);
      } else if (l.kind === "shield") {
        p.shield = Math.min(p.maxShield, p.shield + 30);
        this.pushFeed("+30 SHIELD", "CHARGED", "#6ef7e6", "pickup");
        this.beep(600, 0.1, "sine", 0.03, 240);
      } else {
        this.playerGrenades = Math.min(MAX_GRENADES, this.playerGrenades + 2);
        this.pushFeed("+2 FRAG", "STOCKED", "#ff6b3d", "pickup");
        this.beep(360, 0.1, "square", 0.025, 120);
      }
      const c =
        l.kind === "health"
          ? "#c8ff3e"
          : l.kind === "shield"
            ? "#6ef7e6"
            : l.kind === "grenade"
              ? "#ff6b3d"
              : "#ffd166";
      for (let i = 0; i < 12; i++)
        this.emit(l.x, l.y, rand(-120, 120), rand(-120, 120), 0.4, 2.5, c, 1);
    }
    this.loot = this.loot.filter((l) => !l.taken);
  }

  /* ------------------------------------------------------------------- zone */

  private updateZone(dt: number) {
    const z = this.zone;
    z.timer -= dt;
    const phase = ZONE_PHASES[z.idx];
    if (z.step === "hold") {
      if (z.timer <= 0) {
        z.step = "shrink";
        z.timer = phase.shrink;
        z.startR = z.r;
        z.targetR = phase.radius * (z.idx < 4 ? 2 : z.idx === 4 ? 1.4 : 1);
      }
    } else {
      const total = phase.shrink || 1;
      const p = clamp(1 - Math.max(0, z.timer) / total, 0, 1);
      const eased = p * p * (3 - 2 * p);
      z.r = z.startR + (z.targetR - z.startR) * eased;
      if (z.timer <= 0) {
        z.idx = Math.min(z.idx + 1, ZONE_PHASES.length - 1);
        z.step = "hold";
        z.timer = ZONE_PHASES[z.idx].hold;
        z.targetR =
          ZONE_PHASES[z.idx].radius * (z.idx < 4 ? 2 : z.idx === 4 ? 1.4 : 1);
      }
    }
  }

  private applyZoneDamage(e: Entity, dt: number) {
    if (!e.alive) return;
    if (dist(e.x, e.y, this.zone.x, this.zone.y) <= this.zone.r) return;
    e.hp -= ZONE_PHASES[this.zone.idx].dps * dt;
    if (!e.isBot) {
      this.shake = Math.max(this.shake, 1.4);
      if (Math.random() < dt * 10)
        this.emit(
          e.x + rand(-20, 20),
          e.y + rand(-20, 20),
          rand(-20, 20),
          rand(-40, -10),
          0.45,
          2.5,
          "#ff4ecd",
          1,
        );
    }
    if (e.hp <= 0) this.killEntity(e, undefined, "zone");
  }

  /* -------------------------------------------------------------------- misc */

  private separateBodies() {
    const list = this.entities;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (!b.alive) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const min = a.r + b.r;
        if (d > 0.01 && d < min) {
          const push = (min - d) / 2;
          const nx = dx / d;
          const ny = dy / d;
          a.x = clamp(a.x - nx * push, a.r, this.world.w - a.r);
          a.y = clamp(a.y - ny * push, a.r, this.world.h - a.r);
          b.x = clamp(b.x + nx * push, b.r, this.world.w - b.r);
          b.y = clamp(b.y + ny * push, b.r, this.world.h - b.r);
        }
      }
    }
  }

  private updateParticles(dt: number) {
    const f = dt * 60;
    const nextP: Particle[] = [];
    for (const p of this.particles) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const k = Math.pow(p.drag, f);
      p.vx *= k;
      p.vy *= k;
      if (p.grow) p.size += p.grow * dt;
      nextP.push(p);
    }
    this.particles = nextP;
    const nextT: FloatText[] = [];
    for (const t of this.texts) {
      t.life -= dt;
      if (t.life <= 0) continue;
      t.y -= 28 * dt;
      nextT.push(t);
    }
    this.texts = nextT.slice(-50);
  }

  private updateCamera(dt: number) {
    const viewW = this.cw / this.zoom;
    const viewH = this.ch / this.zoom;
    const k = Math.min(1, dt * 9);
    const aheadX = this.autoAim
      ? 0
      : clamp((this.mouse.x - this.cw * 0.5) * 0.09, -48, 48);
    const aheadY = this.autoAim
      ? 0
      : clamp((this.mouse.y - this.ch * 0.5) * 0.09, -32, 32);
    this.cam.x += (this.player.x + aheadX - viewW / 2 - this.cam.x) * k;
    this.cam.y += (this.player.y + aheadY - viewH / 2 - this.cam.y) * k;
    this.clampCamera();
  }

  private clampCamera() {
    const viewW = this.cw / this.zoom;
    const viewH = this.ch / this.zoom;
    this.cam.x =
      viewW >= this.world.w
        ? (this.world.w - viewW) / 2
        : clamp(this.cam.x, 0, this.world.w - viewW);
    this.cam.y =
      viewH >= this.world.h
        ? (this.world.h - viewH) / 2
        : clamp(this.cam.y, 0, this.world.h - viewH);
  }

  private resize = () => {
    const parent = this.canvas.parentElement;
    const w = parent?.clientWidth || window.innerWidth;
    const h = parent?.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.dpr = dpr;
    this.cw = w;
    this.ch = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.fx?.resize(this.canvas.width, this.canvas.height, w, h);
    this.zoom = clamp(Math.min(w / 980, h / 660), 0.62, 1.12);
    this.clampCamera();
  };

  /* ------------------------------------------------------------------ decals */

  private splat(
    x: number,
    y: number,
    color: string,
    size: number,
    dx: number,
    dy: number,
    drops: number,
  ) {
    const c = this.dctx;
    if (!c) return;
    c.save();
    c.fillStyle = color;
    c.globalAlpha = 0.42;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(
        x + rand(-size, size) * 0.4,
        y + rand(-size, size) * 0.4,
        size * rand(0.32, 0.62),
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.globalAlpha = 0.6;
    for (let i = 0; i < drops; i++) {
      const spread = dx === 0 && dy === 0 ? Math.PI : 0.7;
      const base = Math.atan2(dy, dx);
      const a =
        dx === 0 && dy === 0
          ? rand(0, Math.PI * 2)
          : base + rand(-spread, spread);
      const d = size * rand(0.6, 2.8);
      const r = rand(1, Math.max(1.5, size * 0.17));
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      c.beginPath();
      c.ellipse(px, py, r * rand(1, 2.4), r, a, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 0.2;
    c.fillStyle = "#000000";
    c.beginPath();
    c.arc(x, y, size * 0.22, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  private scorch(x: number, y: number, r: number) {
    const c = this.dctx;
    if (!c) return;
    c.save();
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,0.7)");
    g.addColorStop(0.6, "rgba(10,6,4,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(0,0,0,0.45)";
    c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = rand(0, Math.PI * 2);
      c.lineWidth = rand(1.5, 4);
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4);
      c.lineTo(
        x + Math.cos(a) * r * rand(1, 1.6),
        y + Math.sin(a) * r * rand(1, 1.6),
      );
      c.stroke();
    }
    c.fillStyle = "rgba(255,138,61,0.35)";
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.arc(
        x + rand(-r, r) * 0.7,
        y + rand(-r, r) * 0.7,
        rand(1, 2.4),
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.restore();
  }

  private fadeDecals() {
    if (!this.dctx || this.t < this.decalFadeAt) return;
    this.decalFadeAt = this.t + 2.5;
    const c = this.dctx;
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "rgba(0,0,0,0.05)";
    c.fillRect(0, 0, this.world.w, this.world.h);
    c.restore();
  }

  /* ----------------------------------------------------------------- publish */

  private publish() {
    if (this.destroyed) return;
    const p = this.player;
    const def = WEAPONS[p.weapon];
    const reloading = this.t < p.reloadEnd;
    const reloadDur = Math.max(0.01, p.reloadEnd - p.reloadStart);
    const reloadPct = reloading
      ? clamp(1 - (p.reloadEnd - this.t) / reloadDur, 0, 1)
      : 0;
    const aliveList = this.entities.filter((e) => e.alive);
    const top = [...aliveList]
      .sort((a, b) => b.kills - a.kills)
      .slice(0, 5)
      .map((e) => ({
        name: e.name,
        kills: e.kills,
        you: e.id === 0,
        alive: e.alive,
      }));
    const z = this.zone;
    const buffs: BuffView[] = POWER_IDS.filter((id) => this.has(p, id)).map(
      (id) => ({
        id,
        name: POWERUPS[id].name,
        glyph: POWERUPS[id].glyph,
        color: POWERUPS[id].color,
        remaining: Math.max(0, (p.buffs[id] ?? 0) - this.t),
        total: POWERUPS[id].duration,
      }),
    );
    this.opts.onSnapshot({
      expedition: this.run ? this.expeditionSnapshot() : null,
      world: { ...this.world },
      district: districtAt(p.x, p.y).name,
      waypoint: this.waypoint,
      obstacles: this.walls,
      heat: p.heat,
      perfect: this.charged,
      reloadEligible: !this.cycleTried,
      roundsFired: this.roundsFired,
      roundsHit: this.roundsHit,
      phase: this.phase,
      started: this.phase !== "drop",
      hp: Math.max(0, Math.round(p.hp)),
      maxHp: p.maxHp,
      shield: Math.max(0, Math.round(p.shield)),
      maxShield: p.maxShield,
      alive: this.phase === "over" ? this.placement : aliveList.length,
      total: 24,
      kills: p.kills,
      time: Math.max(
        0,
        Math.round(this.t - (this.playlist === "range" ? 1 : 2.5)),
      ),
      weapon: p.weapon,
      weaponName: def.name,
      weaponShort: def.short,
      weaponColor: def.color,
      mag: p.mag,
      magSize: def.mag,
      reloading,
      reloadPct,
      feed: this.feed
        .filter((f) => this.t - f.t < 6)
        .slice(0, 4)
        .map(({ id, text, name, color, kind }) => ({
          id,
          text,
          name,
          color,
          kind,
        })),
      outside: p.alive && dist(p.x, p.y, z.x, z.y) > z.r,
      closing: z.step === "shrink",
      nextIn: Math.max(0, Math.ceil(z.timer)),
      zonePhase: z.idx + 1,
      zoneDamage: ZONE_PHASES[z.idx].dps,
      dashReady: clamp(1 - Math.max(0, this.dashReadyAt - this.t) / 2.1, 0, 1),
      grenades: this.playerGrenades,
      maxGrenades: MAX_GRENADES,
      grenadeReady: clamp(
        1 - Math.max(0, this.grenadeReadyAt - this.t) / 0.6,
        0,
        1,
      ),
      buffs,
      drop: this.drop
        ? {
            x: this.drop.x,
            y: this.drop.y,
            landed: this.drop.landed,
            eta: Math.max(0, Math.ceil(this.drop.landAt - this.t)),
          }
        : null,
      announce:
        this.announceItem && this.t - this.announceAt < 2.4
          ? this.announceItem
          : null,
      pickups: this.powers.map((pw) => ({
        x: pw.x,
        y: pw.y,
        color: POWERUPS[pw.id].color,
      })),
      leader: top[0]?.name ?? "—",
      leaderKills: top[0]?.kills ?? 0,
      spree: this.t - this.lastKillAt < 5 ? this.spree : 0,
      spreeLabel:
        this.spree >= 3
          ? "RAMPAGE"
          : this.spree === 2
            ? "DOUBLE KILL"
            : "ELIMINATED",
      dots: this.entities.map((e) => ({
        x: e.x,
        y: e.y,
        alive: e.alive,
        you: e.id === 0,
        ally: !!this.run && e.id < 3,
        color: e.id === 0 ? this.agent.color : e.color,
      })),
      top:
        top.length === 0
          ? [{ name: p.name, kills: p.kills, you: true, alive: false }]
          : top.some((t) => t.you)
            ? top
            : [
                ...top.slice(0, 4),
                { name: p.name, kills: p.kills, you: true, alive: p.alive },
              ],
      zone: { x: z.x, y: z.y, r: z.r, nx: z.x, nr: z.targetR },
    });
  }

  /* ------------------------------------------------------------------ render */

  private render() {
    const ctx = this.ctx;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#040806";
    ctx.fillRect(0, 0, this.cw, this.ch);

    const shakeX = this.fxEnabled
      ? this.kick.x + rand(-this.shake, this.shake) * 0.32
      : 0;
    const shakeY = this.fxEnabled
      ? this.kick.y + rand(-this.shake, this.shake) * 0.32
      : 0;

    ctx.save();
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.cam.x + shakeX, -this.cam.y + shakeY);

    const vx = this.cam.x - 80;
    const vy = this.cam.y - 80;
    const vw = this.cw / this.zoom + 160;
    const vh = this.ch / this.zoom + 160;

    ctx.fillStyle = "#030605";
    ctx.fillRect(vx, vy, vw, vh);

    if (this.scene) ctx.drawImage(this.scene, 0, 0, this.world.w, this.world.h);
    else {
      ctx.fillStyle = "#364436";
      ctx.fillRect(0, 0, this.world.w, this.world.h);
    }

    // splatter + scorch decals
    if (this.decal) ctx.drawImage(this.decal, 0, 0, this.world.w, this.world.h);

    // storm
    ctx.save();
    ctx.beginPath();
    ctx.rect(vx, vy, vw, vh);
    ctx.arc(
      this.zone.x,
      this.zone.y,
      Math.max(1, this.zone.r),
      0,
      Math.PI * 2,
      true,
    );
    ctx.fillStyle = "rgba(9, 4, 12, 0.74)";
    ctx.fill("evenodd");
    const playerOutside =
      dist(this.player.x, this.player.y, this.zone.x, this.zone.y) >
      this.zone.r;
    const zoneColor = playerOutside ? "#ff4ecd" : "#6ef7e6";
    ctx.shadowColor = zoneColor;
    ctx.shadowBlur = 26;
    ctx.strokeStyle = zoneColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(this.zone.x, this.zone.y, Math.max(1, this.zone.r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([16, 14]);
    ctx.beginPath();
    ctx.arc(
      this.zone.x,
      this.zone.y,
      Math.max(1, this.zone.targetR),
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.strokeStyle = "rgba(200,255,62,0.18)";
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, this.world.w - 12, this.world.h - 12);

    if (!this.scene) this.renderWalls();
    this.renderBarrels();
    this.renderRelays();
    this.renderDropGround();
    this.renderLoot();
    this.renderPowers();
    this.renderGrenades();
    this.renderBullets();
    this.renderEntities();
    this.renderBlasts();
    this.renderParticles();
    this.renderDropAir();
    this.renderTexts();

    ctx.restore();

    this.renderScreenOverlay(dpr, shakeX, shakeY);

    if (this.fx && this.fxEnabled && !this.fx.lost) {
      this.renderFx(shakeX, shakeY);
    } else if (this.fx?.lost) {
      this.applyFxVisibility();
    }
  }

  private renderFx(shakeX: number, shakeY: number) {
    if (!this.fx) return;
    const waves = this.waves;
    waves.fill(0);
    const recent = this.blasts.filter((b) => b.r >= 80).slice(-4);
    recent.forEach((b, i) => {
      const p = 1 - b.life / b.max;
      const sx = (b.x - this.cam.x + shakeX) * this.zoom;
      const sy = (b.y - this.cam.y + shakeY) * this.zoom;
      waves[i * 4] = sx;
      waves[i * 4 + 1] = this.ch - sy;
      waves[i * 4 + 2] = b.r * (0.15 + p * 1.7) * this.zoom;
      waves[i * 4 + 3] = (1 - p) * (b.r > 120 ? 1 : 0.6);
    });
    const p = this.player;
    const hpRatio = p.hp / p.maxHp;
    this.fx.render(this.canvas, {
      time: this.t,
      chroma: clamp(this.shake / 14 + this.flash * 0.5 + this.hurt * 0.5, 0, 1),
      hurt: this.hurt,
      storm: this.storm,
      lowhp: p.alive && hpRatio < 0.35 ? 1 - hpRatio / 0.35 : 0,
      flash: this.flash,
      bloom: 1.25,
      waves,
      width: this.cw,
      height: this.ch,
    });
  }

  private renderScreenOverlay(dpr: number, shakeX: number, shakeY: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // hit marker
    const age = this.t - this.hitMarker.t;
    if (age < 0.22) {
      const sx = (this.hitMarker.x - this.cam.x + shakeX) * this.zoom;
      const sy = (this.hitMarker.y - this.cam.y + shakeY) * this.zoom;
      const a = 1 - age / 0.22;
      const s = this.hitMarker.kill ? 13 : 8;
      ctx.globalAlpha = a;
      ctx.strokeStyle = this.hitMarker.kill ? "#ff4e6a" : "#ffffff";
      ctx.lineWidth = this.hitMarker.kill ? 3 : 2;
      ctx.beginPath();
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        ctx.moveTo(sx + dx * s * 0.45, sy + dy * s * 0.45);
        ctx.lineTo(sx + dx * s, sy + dy * s);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // reticle
    if (!this.opts.mobile && this.phase !== "drop") {
      const x = this.mouse.x;
      const y = this.mouse.y;
      const spread = 4 + this.player.heat * 13 + Math.min(4, this.shake * 0.3);
      ctx.strokeStyle = "rgba(200,255,62,0.9)";
      ctx.lineWidth = 1.4;
      ctx.shadowColor = "#c8ff3e";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(x, y, 8 + spread * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 10 - spread, y);
      ctx.lineTo(x - spread, y);
      ctx.moveTo(x + spread, y);
      ctx.lineTo(x + 10 + spread, y);
      ctx.moveTo(x, y - 10 - spread);
      ctx.lineTo(x, y - spread);
      ctx.moveTo(x, y + spread);
      ctx.lineTo(x, y + 10 + spread);
      ctx.stroke();
      ctx.fillStyle = "rgba(200,255,62,0.95)";
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
      // grenade cooldown arc
      if (this.playerGrenades > 0) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,107,61,0.8)";
        ctx.lineWidth = 2;
        const ready = clamp(
          1 - Math.max(0, this.grenadeReadyAt - this.t) / 0.6,
          0,
          1,
        );
        ctx.beginPath();
        ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 0.5 * ready);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private renderWalls() {
    const ctx = this.ctx;
    for (const w of WALLS) {
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.fillRect(w.x + 7, w.y + 9, w.w, w.h);
      const g = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      g.addColorStop(0, "#1c2b23");
      g.addColorStop(1, "#111a15");
      ctx.fillStyle = g;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = "rgba(200,255,62,0.24)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w.x + 0.75, w.y + 0.75, w.w - 1.5, w.h - 1.5);
      ctx.fillStyle = "rgba(200,255,62,0.5)";
      ctx.fillRect(w.x + 6, w.y + 6, Math.min(22, w.w - 12), 3);
      ctx.fillStyle = "rgba(110,247,230,0.28)";
      ctx.fillRect(w.x + w.w - 26, w.y + w.h - 8, Math.min(18, w.w - 12), 2);
    }
  }

  private renderBarrels() {
    for (const b of this.barrels)
      if (b.alive) drawFuelDrum(this.ctx, b.x, b.y, b.r, b.hp, this.t);
  }

  private renderDropGround() {
    const d = this.drop;
    if (!d) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(d.x, d.y);
    if (!d.landed) {
      const p = clamp(1 - (d.landAt - this.t) / 5, 0, 1);
      const pulse = 1 + Math.sin(this.t * 8) * 0.06;
      ctx.strokeStyle = "rgba(255,209,102,0.85)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -this.t * 40;
      ctx.beginPath();
      ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(255,209,102,${0.06 + p * 0.12})`;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(0,0,0,${0.15 + p * 0.45})`;
      ctx.beginPath();
      ctx.ellipse(0, 4, 10 + p * 18, 6 + p * 10, 0, 0, Math.PI * 2);
      ctx.fill();
      const inv = 1 / this.zoom;
      ctx.font = `700 ${13 * inv}px 'Barlow Condensed', sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd166";
      ctx.fillText(`DROP ${Math.max(0, Math.ceil(d.landAt - this.t))}`, 0, -60);
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(-15, -11, 36, 30);
      ctx.shadowColor = "#ffd166";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#2a2412";
      ctx.fillRect(-18, -18, 36, 36);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.beginPath();
      ctx.moveTo(-18, -18);
      ctx.lineTo(18, 18);
      ctx.moveTo(18, -18);
      ctx.lineTo(-18, 18);
      ctx.stroke();
      const pulse = (this.t * 0.8) % 1;
      ctx.strokeStyle = `rgba(255,209,102,${1 - pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24 + pulse * 40, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderDropAir() {
    const d = this.drop;
    if (!d || d.landed) return;
    const ctx = this.ctx;
    const p = clamp(1 - (d.landAt - this.t) / 5, 0, 1);
    const h = (1 - p) * (1 - p) * 520;
    ctx.save();
    // beacon beam
    const beam = ctx.createLinearGradient(d.x, d.y - 600, d.x, d.y);
    beam.addColorStop(0, "rgba(255,209,102,0)");
    beam.addColorStop(1, "rgba(255,209,102,0.45)");
    ctx.fillStyle = beam;
    ctx.fillRect(d.x - 5, d.y - 600, 10, 600);
    // falling crate
    const s = 1.7 - p * 0.7;
    ctx.translate(d.x, d.y - h);
    ctx.scale(s, s);
    ctx.shadowColor = "#ffd166";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#2a2412";
    ctx.fillRect(-18, -18, 36, 36);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.shadowBlur = 0;
    // parachute lines
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-18, -18);
    ctx.lineTo(-30, -52);
    ctx.moveTo(18, -18);
    ctx.lineTo(30, -52);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,209,102,0.85)";
    ctx.beginPath();
    ctx.ellipse(0, -54, 36, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderLoot() {
    for (const l of this.loot)
      drawPickup(
        this.ctx,
        l,
        this.t,
        dist(l.x, l.y, this.player.x, this.player.y) < 135,
      );
  }

  private renderPowers() {
    const ctx = this.ctx;
    for (const pw of this.powers) {
      const def = POWERUPS[pw.id];
      const bob = Math.sin(this.t * 3 + pw.bob) * 5;
      ctx.save();
      ctx.translate(pw.x, pw.y + bob);
      // ground halo
      ctx.fillStyle = `${def.color}22`;
      ctx.beginPath();
      ctx.ellipse(0, 18 - bob, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // orbit ring
      ctx.strokeStyle = `${def.color}88`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        24 + Math.sin(this.t * 4 + pw.bob) * 2,
        this.t * 2,
        this.t * 2 + Math.PI * 1.4,
      );
      ctx.stroke();
      // hexagon
      ctx.rotate(this.t * 1.2 + pw.bob);
      ctx.shadowColor = def.color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = "rgba(6,10,8,0.92)";
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const x = Math.cos(a) * 16;
        const y = Math.sin(a) * 16;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(pw.x, pw.y + bob);
      ctx.fillStyle = def.color;
      ctx.font = "700 10px 'Barlow Condensed', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(def.glyph, 0, 1);
      ctx.restore();
    }
  }

  private renderGrenades() {
    const ctx = this.ctx;
    for (const g of this.grenades) {
      const danger = g.fuse < 0.9;
      if (g.z <= 0.5 || danger) {
        const blink = Math.sin(this.t * (danger ? 28 : 10)) > 0;
        ctx.save();
        ctx.strokeStyle = `rgba(255,70,60,${danger ? (blink ? 0.75 : 0.35) : 0.2})`;
        ctx.fillStyle = `rgba(255,60,50,${danger ? 0.08 : 0.03})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(g.x, g.y, GRENADE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(g.x + 2, g.y + 3, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      const gy = g.y - g.z * 0.6;
      ctx.save();
      ctx.translate(g.x, gy);
      ctx.rotate(g.spin);
      ctx.fillStyle = "#2b3a2f";
      ctx.strokeStyle = "#7f9b86";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = Math.sin(this.t * 24) > 0 ? "#ff3b3b" : "#ffb3a8";
      ctx.shadowColor = "#ff3b3b";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderBullets() {
    const ctx = this.ctx;
    ctx.save();
    ctx.lineCap = "round";
    for (const g of this.glints) {
      ctx.globalAlpha = Math.max(0, 1 - (this.t - g.t) / 0.16) * 0.75;
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.lineTo(g.ex, g.ey);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const b of this.bullets) {
      if (b.rocket) {
        const a = Math.atan2(b.vy, b.vx);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(a);
        ctx.shadowColor = "#ffb347";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(-10, -3, 16, 6);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(7, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      const tx = b.x - b.vx * 0.034;
      const ty = b.y - b.vy * 0.034;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12;
      const trail = ctx.createLinearGradient(tx, ty, b.x, b.y);
      trail.addColorStop(0, `${b.color}00`);
      trail.addColorStop(0.48, `${b.color}b0`);
      trail.addColorStop(1, "#fff7d6");
      ctx.strokeStyle = trail;
      ctx.lineWidth = b.dmg > 40 ? 3.4 : 2.2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderEntities() {
    const ctx = this.ctx;
    const z = this.zoom;
    const ordered = this.entities
      .filter((e) => e.alive)
      .sort((a, b) => a.y - b.y);
    const cx = this.cam.x + this.cw / this.zoom / 2,
      cy = this.cam.y + this.ch / this.zoom / 2;
    const props = this.walls
      .map((wall, index) => ({ wall, index }))
      .filter(
        ({ wall: w }) =>
          w.x + w.w > this.cam.x - 80 &&
          w.x < this.cam.x + this.cw / this.zoom + 80 &&
          w.y + w.h > this.cam.y - 80 &&
          w.y < this.cam.y + this.ch / this.zoom + 80,
      )
      .sort((a, b) => a.wall.y + a.wall.h - (b.wall.y + b.wall.h));
    let prop = 0;
    const paintProps = (y: number) => {
      while (
        prop < props.length &&
        props[prop].wall.y + props[prop].wall.h <= y
      ) {
        const a = props[prop++];
        drawStructure(ctx, a.wall, a.index, this.playlist, cx, cy);
      }
    };
    for (const e of ordered) {
      paintProps(e.y);
      if (
        e.x < this.cam.x - 90 ||
        e.y < this.cam.y - 90 ||
        e.x > this.cam.x + this.cw / this.zoom + 90 ||
        e.y > this.cam.y + this.ch / this.zoom + 90
      )
        continue;
      const isYou = e.id === 0;
      const r = e.r;
      const phantom = this.has(e, "phantom");
      if (
        phantom &&
        !isYou &&
        dist(e.x, e.y, this.player.x, this.player.y) > 260
      )
        continue;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.globalAlpha = phantom ? (isYou ? 0.5 : 0.35) : 1;

      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(2, r * 0.72, r * 0.95, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.run && e.id < 3) {
        ctx.save();
        ctx.strokeStyle = isYou ? "#bfed8766" : "#86dcdfbb";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (this.run.apex) {
          const a = this.t * 1.7 + e.id;
          ctx.fillStyle = BRANCHES[MUTATIONS[this.run.apex].family].color;
          for (let i = 0; i < 3; i++) {
            const ang = a + (i * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(
              Math.cos(ang) * (r + 10),
              Math.sin(ang) * (r + 10),
              2.4,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
        }
        ctx.restore();
      }
      // buff auras
      const active = POWER_IDS.filter((id) => this.has(e, id));
      active.forEach((id, i) => {
        const a = this.t * 3 + (i / Math.max(1, active.length)) * Math.PI * 2;
        ctx.fillStyle = POWERUPS[id].color;
        ctx.shadowColor = POWERUPS[id].color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(
          Math.cos(a) * (r + 10),
          Math.sin(a) * (r + 10),
          3,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      if (this.has(e, "fortify")) {
        ctx.strokeStyle = "rgba(200,255,62,0.7)";
        ctx.fillStyle = "rgba(200,255,62,0.08)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + this.t * 0.6;
          const x = Math.cos(a) * (r + 8);
          const y = Math.sin(a) * (r + 8);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (this.has(e, "overdrive")) {
        ctx.strokeStyle = `rgba(255,78,205,${0.4 + Math.sin(this.t * 12) * 0.25})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (isYou && this.t < this.dashUntil) {
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r + 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (isYou) {
        const pulse = 1 + Math.sin(this.t * 3.4) * 0.06;
        ctx.strokeStyle = `${this.agent.color}44`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, (r + 17) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = `${this.agent.color}88`;
        ctx.beginPath();
        ctx.arc(0, 0, r + 26, this.t * 0.8, this.t * 0.8 + Math.PI * 1.3);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      drawOperative(ctx, e, this.t, this.playlist === "range" && e.isBot);

      const inv = 1 / z;
      const bw = (isYou ? 46 : 38) * inv;
      const bh = 4 * inv;
      const by = -r - 12 * inv;
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(-bw / 2 - inv, by - inv, bw + inv * 2, bh + inv * 2);
      ctx.fillStyle =
        e.hp / e.maxHp > 0.5 ? (isYou ? "#c8ff3e" : e.color) : "#ff6b6b";
      ctx.fillRect(-bw / 2, by, bw * clamp(e.hp / e.maxHp, 0, 1), bh);
      if (e.shield > 0.5) {
        ctx.fillStyle = "#6ef7e6";
        ctx.fillRect(
          -bw / 2,
          by - 3 * inv,
          bw * clamp(e.shield / e.maxShield, 0, 1),
          1.6 * inv,
        );
      }
      ctx.font = `700 ${10 * inv}px 'Barlow Condensed', sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = isYou ? "#dbffb0" : "#d8e1d1";
      ctx.shadowColor = "#07110a";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1;
      ctx.fillText(e.name, 0, by - 7 * inv);
      ctx.restore();
    }
    paintProps(Infinity);
  }

  private renderBlasts() {
    const ctx = this.ctx;
    for (const b of this.blasts) {
      const p = 1 - b.life / b.max;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const lightR = b.r * (1.1 + p * 0.6);
      const light = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, lightR);
      light.addColorStop(0, `rgba(255,210,150,${0.5 * (1 - p)})`);
      light.addColorStop(0.5, `rgba(255,120,60,${0.22 * (1 - p)})`);
      light.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(b.x, b.y, lightR, 0, Math.PI * 2);
      ctx.fill();
      if (p < 0.55) {
        const fr = b.r * 0.55 * (0.45 + p * 1.3);
        const fire = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, fr);
        fire.addColorStop(0, `rgba(255,255,255,${1 - p * 1.6})`);
        fire.addColorStop(0.35, `rgba(255,220,120,${0.9 - p * 1.4})`);
        fire.addColorStop(1, "rgba(255,80,30,0)");
        ctx.fillStyle = fire;
        ctx.beginPath();
        ctx.arc(b.x, b.y, fr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.lineWidth = 7 * (1 - p) + 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * (0.2 + p * 1.05), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderParticles() {
    const ctx = this.ctx;
    // smoke
    for (const p of this.particles) {
      if (p.kind !== 2) continue;
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a * 0.68;
      const s = p.size * 3.4;
      if (typeof document !== "undefined")
        ctx.drawImage(smokeCloud(), p.x - s / 2, p.y - s / 2, s, s);
    }
    // debris + normal
    for (const p of this.particles) {
      if (p.kind === 2 || p.kind === 1) continue;
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.kind === 3) {
        ctx.fillRect(p.x - p.size, p.y - p.size * 0.5, p.size * 2, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // glow
    ctx.globalCompositeOperation = "lighter";
    for (const p of this.particles) {
      if (p.kind !== 1) continue;
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  private renderTexts() {
    const ctx = this.ctx;
    const inv = 1 / this.zoom;
    for (const f of this.texts) {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = `700 ${f.size * inv}px 'Barlow Condensed', sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillText(f.text, f.x + inv, f.y + inv);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
