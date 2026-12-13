import type { WeaponId } from "./data";

export const FIELD = { w: 4400, h: 2800 };
export const BAY = { w: 2200, h: 1400 };
export type AgentId = "vyper" | "nova" | "ghost" | "brute";
export const SPECIALISTS: Record<
  AgentId,
  { role: string; weapon: WeaponId; color: string; detail: string }
> = {
  vyper: {
    role: "Assault",
    weapon: "smg",
    color: "#bcf36e",
    detail: "Fast flanker. Fires 15% faster.",
  },
  ghost: {
    role: "Recon",
    weapon: "rail",
    color: "#87d8da",
    detail: "Long-range rail support with precise shots.",
  },
  nova: {
    role: "Support",
    weapon: "pistol",
    color: "#cba9e5",
    detail: "Restores 8 health to nearby allies every 8 seconds.",
  },
  brute: {
    role: "Heavy",
    weapon: "shotgun",
    color: "#eba374",
    detail: "Reinforced armor and a close-range scatter cannon.",
  },
};
export function wingmates(
  leader: string,
  requested: readonly string[] = [],
): [AgentId, AgentId] {
  const list = [
    ...new Set([...requested, "ghost", "nova", "brute", "vyper"]),
  ].filter((id) => id !== leader && id in SPECIALISTS);
  return [list[0] as AgentId, list[1] as AgentId];
}
export const DISTRICTS = [
  {
    id: "canopy",
    name: "Canopy Relay",
    code: "A1",
    x: 740,
    y: 650,
    biome: "Deep jungle",
    risk: "Balanced",
    color: "#c1ed80",
    detail:
      "Dense canopy and a sheltered communications outpost. A forgiving first drop.",
  },
  {
    id: "spire",
    name: "Spire Crossing",
    code: "A2",
    x: 2150,
    y: 580,
    biome: "Highland pass",
    risk: "Contested",
    color: "#a5cba0",
    detail:
      "An elevated supply corridor. Long sightlines reward a recon wingmate.",
  },
  {
    id: "quarry",
    name: "Ember Quarry",
    code: "A3",
    x: 3600,
    y: 670,
    biome: "Industrial basin",
    risk: "Hot drop",
    color: "#eab07b",
    detail: "Rich supply caches between refinery sheds. Expect an early fight.",
  },
  {
    id: "lowlands",
    name: "Fern Lowlands",
    code: "B1",
    x: 720,
    y: 2100,
    biome: "River valley",
    risk: "Balanced",
    color: "#89bfb0",
    detail:
      "Broken tree cover and plenty of room to regroup before the next storm.",
  },
  {
    id: "nexus",
    name: "Core Station",
    code: "B2",
    x: 2190,
    y: 2020,
    biome: "Research compound",
    risk: "Hot drop",
    color: "#bba6cc",
    detail:
      "An abandoned research hub with close cover and high squad traffic.",
  },
  {
    id: "docks",
    name: "Glass Docks",
    code: "B3",
    x: 3570,
    y: 2070,
    biome: "Coastal yards",
    risk: "Contested",
    color: "#91bfc7",
    detail:
      "Cargo lanes and maintenance bays. A useful staging point for your next rotation.",
  },
] as const;
export type DistrictId = (typeof DISTRICTS)[number]["id"];
export const districtById = (id: string) =>
  DISTRICTS.find((d) => d.id === id) ?? DISTRICTS[0];
export function districtAt(x: number, y: number) {
  return DISTRICTS.reduce(
    (best, d) =>
      Math.hypot(d.x - x, d.y - y) < Math.hypot(best.x - x, best.y - y)
        ? d
        : best,
    DISTRICTS[0] as (typeof DISTRICTS)[number],
  );
}
export const BRANCHES = {
  assault: {
    name: "Assault",
    color: "#f1ac78",
    synergy: "+15% squad damage",
    label: "Overdrive",
  },
  guardian: {
    name: "Guardian",
    color: "#a5dbbf",
    synergy: "20% less incoming damage",
    label: "Bulwark",
  },
  synapse: {
    name: "Synapse",
    color: "#bea3f1",
    synergy: "25% shorter pulse cooldowns",
    label: "Resonance",
  },
} as const;
export type Branch = keyof typeof BRANCHES;
export const MUTATIONS = {
  kinetic: {
    name: "Kinetic Surge",
    family: "assault",
    icon: "bolt",
    code: "A–01",
    effect: "All squad weapons deal 20% more damage.",
    stat: "+20% DAMAGE",
  },
  split: {
    name: "Split Chamber",
    family: "assault",
    icon: "crosshair",
    code: "A–02",
    effect:
      "Every fourth volley adds two side shots at 65% damage. Applies to every squad member.",
    stat: "+2 SIDE SHOTS",
  },
  afterburn: {
    name: "Afterburn",
    family: "assault",
    icon: "flame",
    code: "A–03",
    effect:
      "Squad eliminations release a 32-damage pulse against nearby enemies.",
    stat: "32 PULSE DAMAGE",
  },
  aegis: {
    name: "Aegis Mesh",
    family: "guardian",
    icon: "shield",
    code: "G–01",
    effect:
      "Every squad member gains 45 shield capacity and an immediate full shield refill.",
    stat: "+45 MAX SHIELD",
  },
  lifeline: {
    name: "Lifeline",
    family: "guardian",
    icon: "heart",
    code: "G–02",
    effect: "Restore 8 health to each living squad member every 4 seconds.",
    stat: "8 HP / 4 SEC",
  },
  harvest: {
    name: "Vital Harvest",
    family: "guardian",
    icon: "plus",
    code: "G–03",
    effect:
      "Every squad elimination restores 16 health and 10 shield to each surviving ally.",
    stat: "+16 HP ON ELIM",
  },
  arc: {
    name: "Arc Conduit",
    family: "synapse",
    icon: "spark",
    code: "S–01",
    effect:
      "Every third squad hit arcs 22 damage to a second enemy within 260 units.",
    stat: "22 CHAIN DAMAGE",
  },
  haste: {
    name: "Pack Instinct",
    family: "synapse",
    icon: "arrow",
    code: "S–02",
    effect:
      "The entire squad moves 25% faster. Your dash recharges 30% sooner.",
    stat: "+25% MOBILITY",
  },
  echo: {
    name: "Echo Cycle",
    family: "synapse",
    icon: "refresh",
    code: "S–03",
    effect: "Your whole squad reloads 35% faster and fires 15% faster.",
    stat: "−35% RELOAD TIME",
  },
  orbital: {
    name: "Orbital Cascade",
    family: "assault",
    icon: "target",
    code: "Ω–01",
    effect:
      "Every 7 seconds, an orbital pulse hits up to three nearby enemies for 70 damage each.",
    stat: "TRIPLE ORBITAL STRIKE",
  },
  phoenix: {
    name: "Phoenix Pact",
    family: "guardian",
    icon: "flame",
    code: "Ω–02",
    effect:
      "Rally all fallen wingmates now. Every member also gains one full-health resurrection this run.",
    stat: "SQUAD RESURRECTION",
  },
  tempest: {
    name: "Neural Tempest",
    family: "synapse",
    icon: "bolt",
    code: "Ω–03",
    effect:
      "Every 4 seconds, lightning arcs through up to four nearby enemies for 30 damage each.",
    stat: "FOUR-TARGET ARC",
  },
} as const;
export type MutationId = keyof typeof MUTATIONS;
export const APEX: MutationId[] = ["orbital", "phoenix", "tempest"];
export const GENES = Object.keys(MUTATIONS) as MutationId[];
export const COMMON = GENES.filter((id) => !APEX.includes(id));
export type Draft = {
  id: number;
  kind: "insertion" | "mutation" | "apex";
  cards: MutationId[];
};
export type Threat = 1 | 2 | 3;
export const THREATS = {
  1: { name: "Pathfinder", health: 1, damage: 1, storm: 1, xp: 1 },
  2: { name: "Veteran", health: 1.18, damage: 1.15, storm: 1.08, xp: 1.2 },
  3: { name: "Nightmare", health: 1.35, damage: 1.35, storm: 1.2, xp: 1.4 },
} as const;
export type RunRecord = {
  threat: Threat;
  seed: string;
  build: MutationId[];
  squadKills: number;
  revives: number;
  sectors: number;
  apex: MutationId | null;
  members: { name: string; agent: AgentId; kills: number }[];
};
export class ExpeditionRun {
  readonly seed: string;
  private rng: number;
  build: MutationId[] = [];
  flux = 0;
  spent = 0;
  rerolls = 1;
  revives = 0;
  squadKills = 0;
  sectors = new Set<string>();
  draft: Draft | null = null;
  private serial = 0;
  apex: MutationId | null = null;
  constructor(seed: number) {
    this.rng = seed >>> 0;
    this.seed = (seed >>> 0)
      .toString(16)
      .slice(-6)
      .padStart(6, "0")
      .toUpperCase();
  }
  roll() {
    this.rng = (Math.imul(this.rng, 1664525) + 1013904223) >>> 0;
    return this.rng / 4294967296;
  }
  shuffle<T>(list: readonly T[]) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.roll() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  get need() {
    return (
      65 +
      25 * Math.max(0, this.build.filter((x) => !APEX.includes(x)).length - 1)
    );
  }
  has(id: MutationId) {
    return this.build.includes(id);
  }
  resonance(b: Branch) {
    return this.build.filter((id) => MUTATIONS[id].family === b).length >= 2;
  }
  offer(kind: Draft["kind"], exclude: MutationId[] = []) {
    if (kind === "apex" && this.apex) return false;
    const pool = this.shuffle(
      kind === "apex" ? APEX : COMMON.filter((id) => !this.has(id)),
    );
    if (!pool.length) return false;
    const a = [
      ...pool.filter((id) => !exclude.includes(id)),
      ...pool.filter((id) => exclude.includes(id)),
    ];
    this.draft = { id: ++this.serial, kind, cards: a.slice(0, 3) };
    return true;
  }
  reroll() {
    if (!this.draft || this.rerolls <= 0 || this.draft.kind === "apex")
      return false;
    const old = this.draft;
    if (
      COMMON.filter((id) => !this.has(id) && !old.cards.includes(id)).length ===
      0
    )
      return false;
    this.rerolls--;
    return this.offer(old.kind, old.cards);
  }
  choose(id: MutationId) {
    if (!this.draft?.cards.includes(id) || this.has(id)) return false;
    if (this.draft.kind === "mutation") {
      this.flux = Math.max(0, this.flux - this.need);
      this.spent++;
    }
    if (APEX.includes(id)) this.apex = id;
    this.build.push(id);
    this.draft = null;
    return true;
  }
  tick(dt: number, teams: number, phase: number) {
    if (this.draft) return;
    this.flux += dt * 1.35;
    if (!this.build.length) this.offer("insertion");
    else if (!this.apex && (teams <= 3 || phase >= 5)) this.offer("apex");
    else if (
      this.flux >= this.need &&
      this.build.filter((x) => !APEX.includes(x)).length < 6
    )
      this.offer("mutation");
  }
}
// District silhouettes have distinct cover arrangements and open approaches.
export function sectorWalls() {
  return DISTRICTS.flatMap((d, k) => {
    const shapes = [
      [-330, -170, 128, 75],
      [-110, -240, 44, 105],
      [140, -208, 150, 80],
      [300, -30, 52, 128],
      [-280, 60, 69, 90],
      [-115, 220, 126, 50],
      [100, 170, 80, 90],
      [165, 15, 60, 28],
      [-60, -80, 78, 34],
    ];
    return shapes.map(([x, y, w, h], i) => ({
      x: d.x + (k % 2 ? -x : x) + Math.sin(k + i) * 18,
      y: d.y + (k % 3 === 2 ? -y : y) + Math.cos(i * k) * 20,
      w,
      h,
    }));
  });
}
