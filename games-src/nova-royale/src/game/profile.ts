import {
  GENES,
  THREATS,
  wingmates,
  type Threat,
  type AgentId,
  type MutationId,
  type RunRecord,
} from "./expedition";
import type { GameResult } from "./engine";
import type { ModId, Playlist } from "./operations";

export interface Profile {
  threat: Threat;
  highestThreat: Threat;
  wingmen: [AgentId, AgentId];
  discovered: MutationId[];
  expeditions: number;
  apexRuns: number;
  lastExpedition: RunRecord | null;
  mod: ModId;
  ownedMods: ModId[];
  xp: number;
  credits: number;
  matches: number;
  wins: number;
  kills: number;
  bestPlacement: number;
  bestKills: number;
  claimed: string[];
  agent: string;
  sound: boolean;
  fx: boolean;
  explosiveKills: number;
  powerups: number;
}

const KEY = "nova-royale-profile-v2";
// existing saves are merged over DEFAULT_PROFILE so new fields appear automatically
export const XP_PER_LEVEL = 600;

export const DEFAULT_PROFILE: Profile = {
  threat: 1,
  highestThreat: 1,
  wingmen: ["ghost", "nova"],
  discovered: [],
  expeditions: 0,
  apexRuns: 0,
  lastExpedition: null,
  mod: "standard",
  ownedMods: ["standard"],
  xp: 180,
  credits: 1250,
  matches: 0,
  wins: 0,
  kills: 0,
  bestPlacement: 24,
  bestKills: 0,
  claimed: [],
  agent: "vyper",
  sound: true,
  fx: true,
  explosiveKills: 0,
  powerups: 0,
};

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<Profile>;
    const accepted: ModId[] = ["standard", "stabilizer", "cycler"];
    const ownedMods: ModId[] = [
      ...new Set<ModId>([
        "standard",
        ...(Array.isArray(parsed.ownedMods)
          ? parsed.ownedMods.filter((id) => accepted.includes(id))
          : []),
      ]),
    ];
    const mod =
      parsed.mod && ownedMods.includes(parsed.mod) ? parsed.mod : "standard";
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      highestThreat: ([1, 2, 3].includes(Number(parsed.highestThreat))
        ? Number(parsed.highestThreat)
        : 1) as Threat,
      threat: ([1, 2, 3].includes(Number(parsed.threat)) &&
      Number(parsed.threat) <= Number(parsed.highestThreat)
        ? Number(parsed.threat)
        : 1) as Threat,
      wingmen: wingmates(
        parsed.agent ?? "vyper",
        Array.isArray(parsed.wingmen) ? parsed.wingmen : [],
      ),
      discovered: [
        ...new Set(
          (Array.isArray(parsed.discovered) ? parsed.discovered : []).filter(
            (id) => GENES.includes(id),
          ),
        ),
      ],
      ownedMods,
      mod,
      claimed: Array.isArray(parsed.claimed) ? parsed.claimed : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore private mode */
  }
}

export interface LevelInfo {
  level: number;
  into: number;
  need: number;
  pct: number;
  totalXp: number;
}

export function levelInfo(xp: number): LevelInfo {
  const total = Math.max(0, xp);
  const level = Math.floor(total / XP_PER_LEVEL) + 1;
  const into = total % XP_PER_LEVEL;
  return {
    level,
    into,
    need: XP_PER_LEVEL,
    pct: Math.round((into / XP_PER_LEVEL) * 100),
    totalXp: total,
  };
}

export const RANKS = [
  "ROOKIE",
  "SCAVENGER",
  "SURVIVOR",
  "STALKER",
  "PREDATOR",
  "APEX",
  "LEGEND",
];

export function rankName(level: number) {
  return RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 2))];
}

export function matchXp(r: GameResult) {
  const base = 70;
  const kills = r.kills * 40;
  const placement =
    Math.round((Math.max(0, r.total - r.placement) / (r.total - 1)) * 23) * 14;
  const win = r.victory ? 340 : 0;
  const flair = r.explosiveKills * 25 + r.powerups * 10 + r.barrels * 5;
  return Math.round(
    (base +
      kills +
      placement +
      win +
      flair +
      (r.expedition
        ? r.expedition.build.length * 18 +
          r.expedition.sectors * 10 +
          (r.expedition.apex ? 90 : 0)
        : 0)) *
      (r.expedition ? THREATS[r.expedition.threat].xp : 1),
  );
}

export function matchArcadeScore(r: GameResult, playlist: Playlist) {
  if (playlist === "range") return 0;
  const placementPts = Math.round(
    (Math.max(0, r.total - r.placement) / Math.max(1, r.total - 1)) * 1800,
  );
  const winPts = r.victory ? 1600 : 0;
  const combatPts =
    r.kills * 220 +
    r.explosiveKills * 90 +
    Math.round(r.damage * 0.6) +
    r.powerups * 45 +
    r.barrels * 25 +
    r.bestSpree * 120;
  const expPts = r.expedition
    ? r.expedition.squadKills * 110 +
      r.expedition.build.length * 140 +
      r.expedition.sectors * 95 +
      (r.expedition.apex ? 450 : 0)
    : 0;
  const mult = r.expedition ? THREATS[r.expedition.threat].xp : 1;
  return Math.min(1_000_000, Math.max(0, Math.round((placementPts + winPts + combatPts + expPts) * mult)));
}

export function matchCredits(r: GameResult) {
  return (
    40 + r.kills * 12 + (r.victory ? 260 : 0) + (r.placement <= 5 ? 90 : 0)
  );
}

export function gradeFor(r: GameResult) {
  const score =
    r.kills * 2 +
    ((r.total - r.placement) / (r.total - 1)) * 11.5 +
    (r.victory ? 12 : 0);
  if (score >= 22) return "S+";
  if (score >= 17) return "S";
  if (score >= 12) return "A";
  if (score >= 7) return "B";
  return "C";
}

export function agentUnlockLevel(agentId: string) {
  if (agentId === "ghost") return 3;
  if (agentId === "brute") return 5;
  return 1;
}
