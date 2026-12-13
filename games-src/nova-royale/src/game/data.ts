export type WeaponId = "pistol" | "smg" | "shotgun" | "rail" | "rpg";

export type PowerId = "overdrive" | "haste" | "rapid" | "vampire" | "phantom" | "fortify";

export interface PowerDef {
  id: PowerId;
  name: string;
  glyph: string;
  color: string;
  duration: number; // seconds
  effect: string;
}

export const POWERUPS: Record<PowerId, PowerDef> = {
  overdrive: {
    id: "overdrive",
    name: "OVERDRIVE",
    glyph: "2X",
    color: "#ff4ecd",
    duration: 10,
    effect: "+75% damage on every round and blast",
  },
  haste: {
    id: "haste",
    name: "HASTE",
    glyph: "SPD",
    color: "#6ef7e6",
    duration: 10,
    effect: "+40% movement speed",
  },
  rapid: {
    id: "rapid",
    name: "RAPID FIRE",
    glyph: "ROF",
    color: "#ffd166",
    duration: 10,
    effect: "Fire 80% faster · reload 40% faster",
  },
  vampire: {
    id: "vampire",
    name: "VAMPIRE",
    glyph: "VMP",
    color: "#ff5a6a",
    duration: 12,
    effect: "Heal 30% of all damage you deal",
  },
  phantom: {
    id: "phantom",
    name: "PHANTOM",
    glyph: "INV",
    color: "#b388ff",
    duration: 8,
    effect: "Near-invisible: rivals can't lock on from range",
  },
  fortify: {
    id: "fortify",
    name: "FORTIFY",
    glyph: "DEF",
    color: "#c8ff3e",
    duration: 8,
    effect: "Full shield refill · take 50% less damage",
  },
};

export const POWER_IDS = Object.keys(POWERUPS) as PowerId[];

export interface WeaponDef {
  id: WeaponId;
  name: string;
  short: string;
  damage: number;
  rate: number; // ms between shots
  spread: number;
  speed: number;
  mag: number;
  reload: number; // ms
  pellets: number;
  range: number;
  color: string;
  tier: string;
  blurb: string;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  pistol: {
    id: "pistol",
    name: "VX-9 Sidearm",
    short: "VX-9",
    damage: 20,
    rate: 250,
    spread: 0.035,
    speed: 1000,
    mag: 12,
    reload: 1000,
    pellets: 1,
    range: 780,
    color: "#c8ff3e",
    tier: "STARTER",
    blurb: "Reliable. Infinite reloads. Never let you down.",
  },
  smg: {
    id: "smg",
    name: "Viper SMG",
    short: "VIPER",
    damage: 10,
    rate: 85,
    spread: 0.11,
    speed: 1080,
    mag: 30,
    reload: 1250,
    pellets: 1,
    range: 720,
    color: "#6ef7e6",
    tier: "RARE",
    blurb: "Shreds shields up close. Hold the trigger, pray a little.",
  },
  shotgun: {
    id: "shotgun",
    name: "Breach 12",
    short: "BREACH",
    damage: 11,
    rate: 780,
    spread: 0.26,
    speed: 900,
    mag: 6,
    reload: 1600,
    pellets: 7,
    range: 480,
    color: "#ff8a3d",
    tier: "EPIC",
    blurb: "Seven reasons to never enter a small room uninvited.",
  },
  rail: {
    id: "rail",
    name: "Longshot Rail",
    short: "LONGSHOT",
    damage: 58,
    rate: 900,
    spread: 0.008,
    speed: 1900,
    mag: 4,
    reload: 2000,
    pellets: 1,
    range: 1500,
    color: "#ff4ecd",
    tier: "LEGENDARY",
    blurb: "One clean line. One very bad day for somebody.",
  },
  rpg: {
    id: "rpg",
    name: "Havoc Launcher",
    short: "HAVOC",
    damage: 30,
    rate: 950,
    spread: 0.02,
    speed: 640,
    mag: 3,
    reload: 2200,
    pellets: 1,
    range: 900,
    color: "#ffd166",
    tier: "MYTHIC",
    blurb: "Rockets that detonate on contact. Supply drop exclusive.",
  },
};

export interface AgentDef {
  id: "vyper" | "nova" | "ghost" | "brute";
  name: string;
  title: string;
  color: string;
  soft: string;
  perk: string;
  perkDetail: string;
  unlockLevel: number;
  image?: string;
  stats: { speed: number; power: number; guard: number };
  monogram: string;
}

export const AGENTS: AgentDef[] = [
  {
    id: "vyper",
    name: "VYPER",
    title: "The Striker",
    color: "#c8ff3e",
    soft: "rgba(200,255,62,0.14)",
    perk: "SLIPSTREAM",
    perkDetail: "+8% movement speed · Dash recharges 20% faster",
    unlockLevel: 1,
    image: "./images/vyper.jpg",
    stats: { speed: 88, power: 62, guard: 55 },
    monogram: "V",
  },
  {
    id: "nova",
    name: "NOVA",
    title: "The Bulwark",
    color: "#ff4ecd",
    soft: "rgba(255,78,205,0.14)",
    perk: "SECOND SKIN",
    perkDetail: "Spawn with +35 overshield · Health kits restore +10",
    unlockLevel: 1,
    image: "./images/nova.jpg",
    stats: { speed: 58, power: 66, guard: 92 },
    monogram: "N",
  },
  {
    id: "ghost",
    name: "GHOST",
    title: "The Whisper",
    color: "#6ef7e6",
    soft: "rgba(110,247,230,0.14)",
    perk: "PHASE HANDLER",
    perkDetail: "+12% fire rate · Rail rounds pierce one target",
    unlockLevel: 3,
    image: "./images/ghost.jpg",
    stats: { speed: 78, power: 84, guard: 48 },
    monogram: "G",
  },
  {
    id: "brute",
    name: "BRUTE",
    title: "The Wall",
    color: "#ff8a3d",
    soft: "rgba(255,138,61,0.14)",
    perk: "IRON LUNG",
    perkDetail: "+30 max health · Dash knocks enemies back",
    unlockLevel: 5,
    image: "./images/brute.jpg",
    stats: { speed: 42, power: 80, guard: 96 },
    monogram: "B",
  },
];

export const BOT_NAMES = [
  "K0BRA",
  "RAZORHEART",
  "MANTIS",
  "HEXWIRE",
  "NIGHTCAP",
  "SABLE",
  "TWO-TONE",
  "JUMPSCARE",
  "GRAVES",
  "PIXEL",
  "HELLBENT",
  "CINDER",
  "STATIC",
  "NOMAD",
  "VANDAL",
  "BLITZ",
  "OUTLAW",
  "TALON",
  "RIPTIDE",
  "GLITCH",
  "WRAITH",
  "DEADEYE",
  "JACKAL",
];

export const BOT_COLORS = [
  "#ff6b6b",
  "#ffd166",
  "#6ef7e6",
  "#ff9f45",
  "#b388ff",
  "#f78fb3",
  "#7bdff2",
  "#f6d365",
  "#a8e05f",
  "#ff7eb6",
];

export interface MissionDef {
  id: string;
  title: string;
  detail: string;
  goal: number;
  reward: number;
  metric: "kills" | "wins" | "bestKills" | "matches" | "explosiveKills" | "powerups";
  unit: string;
}

export const MISSIONS: MissionDef[] = [
  {
    id: "warm-up",
    title: "Warm Up The Arena",
    detail: "Score 10 eliminations across all drops",
    goal: 10,
    reward: 250,
    metric: "kills",
    unit: "ELIMS",
  },
  {
    id: "hat-trick",
    title: "Three's A Crowd",
    detail: "Eliminate 3 operatives in a single drop",
    goal: 3,
    reward: 400,
    metric: "bestKills",
    unit: "ELIMS",
  },
  {
    id: "last-one",
    title: "Take The Crown",
    detail: "Win a match and claim the last spot",
    goal: 1,
    reward: 750,
    metric: "wins",
    unit: "WINS",
  },
  {
    id: "veteran",
    title: "Drop Veteran",
    detail: "Complete 5 matches in the arena",
    goal: 5,
    reward: 300,
    metric: "matches",
    unit: "DROPS",
  },
  {
    id: "demolition",
    title: "Demolition Crew",
    detail: "Get 3 eliminations with explosions",
    goal: 3,
    reward: 450,
    metric: "explosiveKills",
    unit: "BLASTS",
  },
  {
    id: "power-hungry",
    title: "Power Hungry",
    detail: "Collect 8 powerups across all drops",
    goal: 8,
    reward: 350,
    metric: "powerups",
    unit: "POWERUPS",
  },
];

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  bestCombo: number;
  gamesPlayed: number;
  isMe?: boolean;
  accentColor?: string;
}

export const TIPS = [
  "DASH cancels incoming bullets for a beat — use it to cross open ground.",
  "The zone hits harder every phase. Rotate early, loot later.",
  "Shotguns win corners. Railguns win hallways. Know your range.",
  "Health kits are auto-used on pickup. Walk over everything.",
  "Bots fight each other. Third-party a firefight and clean up.",
  "Holding FIRE on a target auto-aims on touch. Keep your thumb moving.",
  "Your first kill wins the duel. Your second wins the match.",
  "Shoot the orange barrels when rivals crowd them. Chain reactions stack.",
  "Supply drops carry the Havoc Launcher. Expect company at the beacon.",
  "Grenade danger rings show the blast radius. Read them, then dash.",
  "Eliminations heal you. Aggression is a survival strategy.",
];
