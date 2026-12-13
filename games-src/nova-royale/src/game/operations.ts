import type { WeaponId } from "./data";

export type Playlist = "squad" | "survival" | "blitz" | "range";
export type ModId = "standard" | "stabilizer" | "cycler";
export const MODES = {
  squad: {
    name: "Squad Expedition",
    short: "Roguelite expedition",
    location: "Verdant Reach",
    label: "ROGUELITE",
    duration: "2–4 MIN",
    players: "8 squads · Trios",
    image: "./images/verdant-reach.webp",
    color: "#c8f878",
    headline: ["SQUAD", "EXPEDITION."],
    description:
      "Lead your fireteam into the frontier. Explore six sectors, evolve your squad, and outlast the final circle.",
    detail: "Three operatives. One evolving build.",
  },
  survival: {
    name: "Solo survival",
    short: "Battle royale",
    location: "Tropic-9",
    label: "CLASSIC",
    duration: "2–3 MIN",
    players: "24 operatives",
    image: "./images/tropic-sector.webp",
    color: "#c5f66b",
    headline: ["LAST ONE", "STANDING."],
    description:
      "Drop into Tropic-9. Gear up, outrun the storm, and be the last operative standing.",
    detail: "The original last-one-standing experience.",
  },
  blitz: {
    name: "Zone rush",
    short: "Accelerated royale",
    location: "The Foundry",
    label: "BLITZ",
    duration: "60–90 SEC",
    players: "24 operatives",
    image: "./images/blitz-sector.webp",
    color: "#f7a064",
    headline: ["ZONE", "RUSH."],
    description:
      "The Foundry is closing in. Deploy with a Viper SMG, chase early supply drops, and survive the accelerated storm.",
    detail: "A faster storm. Not a second to spare.",
  },
  range: {
    name: "Firing range",
    short: "Weapons training",
    location: "Sim bay 03",
    label: "TRAINING",
    duration: "UNLIMITED",
    players: "Solo training",
    image: "./images/range-sector.webp",
    color: "#7bd8dd",
    headline: ["FIRING", "RANGE."],
    description:
      "All five weapons. Moving targets. Zero pressure. Find your rhythm and master the perfect reload.",
    detail: "Test your loadout. Perfect your aim.",
  },
} as const;
export const MOD_IDS: ModId[] = ["standard", "stabilizer", "cycler"];
export const MODS: Record<
  ModId,
  {
    name: string;
    cost: number;
    detail: string;
    recoil: number;
    spread: number;
    reload: number;
  }
> = {
  standard: {
    name: "Standard issue",
    cost: 0,
    detail: "Original handling. Balanced recoil and reload speed.",
    recoil: 1,
    spread: 1,
    reload: 1,
  },
  stabilizer: {
    name: "Stability core",
    cost: 600,
    detail: "25% less recoil and tighter spread. Reloads take 10% longer.",
    recoil: 0.75,
    spread: 0.8,
    reload: 1.1,
  },
  cycler: {
    name: "Fast cycler",
    cost: 800,
    detail: "20% faster reloads in exchange for 15% more recoil.",
    recoil: 1.15,
    spread: 1.05,
    reload: 0.8,
  },
};
export const WEAPON_IDS: WeaponId[] = [
  "pistol",
  "smg",
  "shotgun",
  "rail",
  "rpg",
];
export const WEAPON_FEEL: Record<
  WeaponId,
  {
    kick: number;
    flash: number;
    heat: number;
    body: number;
    tail: number;
    crack: number;
    kind: string;
    code: string;
  }
> = {
  pistol: {
    kick: 3.6,
    flash: 24,
    heat: 0.16,
    body: 142,
    tail: 0.12,
    crack: 2800,
    kind: "Precision sidearm",
    code: "VX / 09",
  },
  smg: {
    kick: 2.3,
    flash: 22,
    heat: 0.13,
    body: 168,
    tail: 0.085,
    crack: 4300,
    kind: "Automatic SMG",
    code: "VP / 30",
  },
  shotgun: {
    kick: 10,
    flash: 53,
    heat: 0.42,
    body: 88,
    tail: 0.31,
    crack: 1900,
    kind: "Scatter cannon",
    code: "BR / 12",
  },
  rail: {
    kick: 7.8,
    flash: 68,
    heat: 0.35,
    body: 280,
    tail: 0.38,
    crack: 6200,
    kind: "Precision railgun",
    code: "LR / 04",
  },
  rpg: {
    kick: 12,
    flash: 66,
    heat: 0.5,
    body: 63,
    tail: 0.44,
    crack: 940,
    kind: "Heavy launcher",
    code: "HV / 03",
  },
};
