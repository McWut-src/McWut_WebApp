import {
  wingmates,
  type Threat,
  type DistrictId,
  type AgentId,
} from "./game/expedition";
import { useCallback, useEffect, useRef, useState } from "react";
import Lobby from "./components/Lobby";
import { MODS, type ModId, type Playlist } from "./game/operations";
import GameView from "./components/GameView";
import Results, {
  type MatchSummary,
  type ScoreSyncState,
} from "./components/Results";
import {
  AGENTS,
  MISSIONS,
  POWERUPS,
  POWER_IDS,
  WEAPONS,
  type ScoreRow,
  type WeaponId,
} from "./game/data";
import type { GameResult } from "./game/engine";
import {
  levelInfo,
  loadProfile,
  matchArcadeScore,
  matchCredits,
  matchXp,
  saveProfile,
  gradeFor,
  type Profile,
} from "./game/profile";
import { Btn, Icon, Modal, WeaponGlyph } from "./components/ui";

type Screen = "lobby" | "game" | "results";

interface ToastState {
  id: number;
  message: string;
  tone: "volt" | "magenta" | "ice";
}

const TONE: Record<ToastState["tone"], string> = {
  volt: "#c8ff3e",
  magenta: "#ff4ecd",
  ice: "#6ef7e6",
};

function playBlip() {
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ac = new AC();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ac.currentTime + 0.12);
    gain.gain.setValueAtTime(0.035, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.18);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.2);
    window.setTimeout(() => ac.close(), 400);
  } catch {
    /* audio unsupported */
  }
}

function postToParent(payload: Record<string, unknown>) {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(payload, window.location.origin);
    }
  } catch {
    /* standalone */
  }
}

function initialMcWutMuted(): boolean | null {
  try {
    const val = localStorage.getItem("mcwut-game-mute");
    if (val === "1") return true;
  } catch {
    /* ignore */
  }
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<Profile>(() => {
    const base = loadProfile();
    const forcedMuted = initialMcWutMuted();
    return forcedMuted === true ? { ...base, sound: false } : base;
  });
  const [screen, setScreen] = useState<Screen>("lobby");
  const [gameKey, setGameKey] = useState(0);
  const [pauseSignal, setPauseSignal] = useState(0);
  const [playlist, setPlaylist] = useState<Playlist>("squad");
  const [sector, setSector] = useState<DistrictId>("canopy");
  const [playerName, setPlayerName] = useState<string>("");
  const [ladderRows, setLadderRows] = useState<ScoreRow[]>([]);
  const [scoreSync, setScoreSync] = useState<ScoreSyncState>({ state: "idle" });
  const chooseThreat = (v: Threat) =>
    setProfile((p) => (v <= p.highestThreat ? { ...p, threat: v } : p));
  const saveSquad = (ids: [AgentId, AgentId]) => {
    setProfile((p) => ({ ...p, wingmen: wingmates(p.agent, ids) }));
    notify("Fireteam Echo ready for deployment");
  };
  const [rangeWeapon, setRangeWeapon] = useState<WeaponId>("smg");
  const [summary, setSummary] = useState<MatchSummary | null>(null);
  const [howOpen, setHowOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef(0);
  const screenRef = useRef<Screen>("lobby");
  screenRef.current = screen;

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    postToParent({ type: "nr:screen", screen, playlist });
  }, [screen, playlist]);

  useEffect(() => {
    if (!toast) return;
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(toastTimer.current);
  }, [toast]);

  const notify = useCallback(
    (message: string, tone: ToastState["tone"] = "volt") => {
      setToast({ id: Date.now(), message, tone });
    },
    [],
  );

  const startGame = useCallback(() => {
    setGameKey((k) => k + 1);
    setSummary(null);
    setScoreSync({ state: "idle" });
    setHowOpen(false);
    setScreen("game");
    window.scrollTo({ top: 0 });
  }, []);

  const testWeapon = useCallback(
    (id: WeaponId) => {
      setPlaylist("range");
      setRangeWeapon(id);
      startGame();
    },
    [startGame],
  );

  const chooseMod = (id: ModId) => {
    const owned = profile.ownedMods.includes(id);
    if (!owned && profile.credits < MODS[id].cost) return;
    setProfile((p) => ({
      ...p,
      mod: id,
      credits: p.credits - (p.ownedMods.includes(id) ? 0 : MODS[id].cost),
      ownedMods: [...new Set([...p.ownedMods, id])],
    }));
    notify(`${MODS[id].name} equipped`);
  };

  const goLobby = useCallback(() => {
    setScreen("lobby");
    window.scrollTo({ top: 0 });
  }, []);

  const toggleSound = useCallback(() => {
    setProfile((p) => {
      const nextSound = !p.sound;
      if (nextSound) playBlip();
      postToParent({ type: "nr:sound", muted: !nextSound });
      return { ...p, sound: nextSound };
    });
  }, []);

  useEffect(() => {
    postToParent({ type: "nr:ready", muted: !profile.sound });
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const data = ev.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "nr:set-muted") {
        const nextSound = !data.muted;
        setProfile((p) => (p.sound === nextSound ? p : { ...p, sound: nextSound }));
      } else if (data.type === "nr:pause") {
        if (screenRef.current === "game") {
          setPauseSignal((n) => n + 1);
        }
      } else if (data.type === "nr:restart") {
        startGame();
      } else if (data.type === "nr:context") {
        if (typeof data.playerName === "string") {
          setPlayerName(data.playerName);
        }
        if (Array.isArray(data.leaderboard)) {
          setLadderRows(
            data.leaderboard.map((row: Record<string, unknown>, idx: number) => ({
              rank: Number(row.rank) || idx + 1,
              name: String(row.displayName || "Player"),
              score: Number(row.bestScore) || 0,
              bestCombo: Number(row.bestCombo) || 0,
              gamesPlayed: Number(row.gamesPlayed) || 0,
              isMe: Boolean(row.isMe),
              accentColor:
                typeof row.accentColor === "string" ? row.accentColor : undefined,
            })),
          );
        }
      } else if (data.type === "nr:score-saved") {
        if (data.ok) {
          setScoreSync({
            state: "saved",
            isNewBest: Boolean(data.isNewBest),
            bestScore: typeof data.bestScore === "number" ? data.bestScore : undefined,
            rank: typeof data.rank === "number" ? data.rank : undefined,
          });
        } else {
          setScoreSync({
            state: "error",
            message:
              typeof data.error === "string"
                ? data.error
                : "Could not save score to leaderboard.",
          });
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startGame]);

  const toggleFx = useCallback(() => {
    setProfile((p) => ({ ...p, fx: !p.fx }));
  }, []);

  const selectAgent = useCallback(
    (id: string) => {
      const agent = AGENTS.find((a) => a.id === id);
      if (!agent) return;
      const lvl = levelInfo(profile.xp).level;
      if (lvl < agent.unlockLevel) {
        notify(
          `${agent.name} unlocks at level ${agent.unlockLevel} — ${agent.unlockLevel - lvl} to go`,
          "magenta",
        );
        return;
      }
      setProfile((p) => ({
        ...p,
        agent: id,
        wingmen: wingmates(id, p.wingmen),
      }));
      notify(`${agent.name} equipped · ${agent.perk} online`, "volt");
    },
    [profile.xp, notify],
  );

  const claimMission = useCallback(
    (id: string) => {
      const mission = MISSIONS.find((m) => m.id === id);
      if (!mission) return;
      if (profile.claimed.includes(id)) return;
      if (profile[mission.metric] < mission.goal) {
        notify("Objective not complete yet", "magenta");
        return;
      }
      setProfile((p) => ({
        ...p,
        credits: p.credits + mission.reward,
        claimed: [...p.claimed, id],
      }));
      notify(`+${mission.reward} credits · mission claimed`, "volt");
    },
    [notify, profile],
  );

  const handleEnd = useCallback(
    (result: GameResult) => {
      const xpEarned = matchXp(result);
      const creditsEarned = matchCredits(result);
      const current = levelInfo(profile.xp);
      const nextXp = profile.xp + xpEarned;
      const next = levelInfo(nextXp);
      const unlocked = AGENTS.filter(
        (a) => a.unlockLevel > current.level && a.unlockLevel <= next.level,
      ).map((a) => a.name);
      const newBest =
        profile.matches === 0 || result.placement < profile.bestPlacement;
      const newBestKills = result.kills > profile.bestKills;
      const matchScore = matchArcadeScore(result, playlist);
      const bestSpree = result.bestSpree ?? 0;

      setSummary({
        result,
        playlist,
        matchScore,
        bestSpree,
        xpEarned,
        creditsEarned,
        oldLevel: current.level,
        newLevel: next.level,
        totalXp: nextXp,
        unlocked,
        newBest,
        newBestKills,
        grade: gradeFor(result),
        unlockedThreat:
          result.victory &&
          result.expedition &&
          result.expedition.threat === profile.highestThreat &&
          profile.highestThreat < 3
            ? ((profile.highestThreat + 1) as Threat)
            : null,
        discoveredNow:
          result.expedition?.build.filter(
            (id) => !profile.discovered.includes(id),
          ) ?? [],
        archiveCount: new Set([
          ...profile.discovered,
          ...(result.expedition?.build ?? []),
        ]).size,
      });

      if (playlist === "range") {
        setScoreSync({ state: "practice" });
      } else if (window.parent && window.parent !== window) {
        setScoreSync({ state: "saving" });
        postToParent({
          type: "nr:score",
          score: matchScore,
          maxCombo: bestSpree,
          playlist,
          victory: result.victory,
          placement: result.placement,
          kills: result.kills,
        });
      } else {
        setScoreSync({ state: "idle" });
      }

      setProfile((p) => ({
        ...p,
        xp: p.xp + xpEarned,
        credits: p.credits + creditsEarned,
        matches: p.matches + 1,
        wins: p.wins + (result.victory ? 1 : 0),
        kills: p.kills + result.kills,
        bestPlacement:
          p.matches === 0
            ? result.placement
            : Math.min(p.bestPlacement, result.placement),
        bestKills: Math.max(p.bestKills, result.kills),
        explosiveKills: p.explosiveKills + result.explosiveKills,
        powerups: p.powerups + result.powerups,
        highestThreat:
          result.victory && result.expedition
            ? (Math.max(
                p.highestThreat,
                Math.min(3, result.expedition.threat + 1),
              ) as Threat)
            : p.highestThreat,
        expeditions: p.expeditions + (result.expedition ? 1 : 0),
        apexRuns: p.apexRuns + (result.expedition?.apex ? 1 : 0),
        discovered: [
          ...new Set([...p.discovered, ...(result.expedition?.build ?? [])]),
        ],
        lastExpedition: result.expedition ?? p.lastExpedition,
      }));

      setScreen("results");
      window.scrollTo({ top: 0 });
    },
    [profile, playlist],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && howOpen) {
        setHowOpen(false);
        return;
      }
      if (e.key !== "Enter" && e.key.toLowerCase() !== "r") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)
      )
        return;
      if (e.key === "Enter" && !howOpen) {
        if (screen === "results") {
          e.preventDefault();
          startGame();
        }
      }
      if (e.key.toLowerCase() === "r" && screen === "results") {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, howOpen, startGame]);

  return (
    <>
      {screen === "lobby" && (
        <Lobby
          profile={profile}
          onThreat={chooseThreat}
          sector={sector}
          onSector={setSector}
          onWingmen={saveSquad}
          playlist={playlist}
          onPlaylist={setPlaylist}
          onTestWeapon={testWeapon}
          onMod={chooseMod}
          onStart={startGame}
          onSelectAgent={selectAgent}
          onClaim={claimMission}
          onToggleSound={toggleSound}
          onToggleFx={toggleFx}
          onOpenHow={() => setHowOpen(true)}
          playerName={playerName}
          ladderRows={ladderRows}
        />
      )}

      {screen === "game" && (
        <GameView
          key={gameKey}
          threat={profile.threat}
          known={profile.discovered}
          wingmen={profile.wingmen}
          sector={sector}
          playlist={playlist}
          initialWeapon={rangeWeapon}
          mod={profile.mod}
          agentId={profile.agent}
          sound={profile.sound}
          fx={profile.fx}
          pauseSignal={pauseSignal}
          onToggleFx={toggleFx}
          onEnd={handleEnd}
          onExit={goLobby}
          onRestart={startGame}
          onToggleSound={toggleSound}
        />
      )}

      {screen === "results" && summary && (
        <Results
          summary={summary}
          scoreSync={scoreSync}
          onAscend={(t) => {
            chooseThreat(t);
            startGame();
          }}
          agentId={profile.agent}
          onPlayAgain={startGame}
          onLobby={goLobby}
        />
      )}

      <FieldManual
        open={howOpen}
        onClose={() => setHowOpen(false)}
        onStart={startGame}
      />

      {toast && (
        <div
          key={toast.id}
          className="fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2.5 rounded-xl border bg-[#0b120e]/95 px-4 py-3 shadow-2xl backdrop-blur-md anim-rise"
          style={{
            borderColor: `${TONE[toast.tone]}55`,
            boxShadow: `0 16px 50px -20px ${TONE[toast.tone]}`,
          }}
        >
          <span
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full"
            style={{
              background: `${TONE[toast.tone]}1f`,
              color: TONE[toast.tone],
            }}
          >
            <Icon
              name={toast.tone === "magenta" ? "lock" : "check"}
              className="h-3.5 w-3.5"
            />
          </span>
          <span className="font-display text-[11px] font-semibold tracking-[0.06em] text-ink">
            {toast.message}
          </span>
        </div>
      )}
    </>
  );
}

const LOOT_INFO: { id: WeaponId; tagline: string }[] = [
  { id: "pistol", tagline: "Default sidearm. Always loaded, never flashy." },
  { id: "smg", tagline: "Fastest fire rate. Best in tight corners." },
  { id: "shotgun", tagline: "Seven pellets. Delete anyone within a dash." },
  {
    id: "rail",
    tagline: "High risk, high reward. Two clean hits end a fight.",
  },
  {
    id: "rpg",
    tagline: "Supply-drop rockets. Splash damage sets off barrels.",
  },
];

function FieldManual({
  open,
  onClose,
  onStart,
}: {
  open: boolean;
  onClose: () => void;
  onStart: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="How To Survive" wide>
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              n: "01",
              t: "DROP & LOOT",
              d: "Land, grab crates, and upgrade off the sidearm. Weapons swap automatically on pickup.",
              c: "#c8ff3e",
              icon: "grid" as const,
            },
            {
              n: "02",
              t: "FIGHT SMART",
              d: "Enemies shoot each other too. Third-party, use cover, and dash through open ground.",
              c: "#6ef7e6",
              icon: "crosshair" as const,
            },
            {
              n: "03",
              t: "BEAT THE STORM",
              d: "The glowing circle shrinks every phase and its damage climbs. Rotate early, not last.",
              c: "#ff4ecd",
              icon: "shield" as const,
            },
          ].map((s) => (
            <div
              key={s.n}
              className="rounded-xl border border-white/10 bg-white/[0.025] p-4"
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid h-8 w-8 place-items-center rounded-lg"
                  style={{ background: `${s.c}18`, color: s.c }}
                >
                  <Icon name={s.icon} className="h-4 w-4" />
                </span>
                <span
                  className="font-display text-[10px] font-bold tracking-[0.16em]"
                  style={{ color: s.c }}
                >
                  {s.n}
                </span>
              </div>
              <div className="mt-3 font-display text-[12px] font-bold tracking-[0.12em] text-ink">
                {s.t}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                {s.d}
              </p>
            </div>
          ))}
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 font-display text-[10px] font-semibold tracking-[0.24em] text-muted">
            <span className="h-3 w-[3px] bg-volt" /> ARSENAL
          </div>
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.08]">
            {LOOT_INFO.map((l) => {
              const w = WEAPONS[l.id];
              return (
                <div
                  key={l.id}
                  className="flex items-center gap-3 bg-white/[0.02] p-3"
                >
                  <div
                    className="grid h-10 w-14 shrink-0 place-items-center rounded-md border border-white/10 bg-black/30"
                    style={{ color: w.color }}
                  >
                    <WeaponGlyph id={l.id} className="h-5 w-auto" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[11px] font-bold tracking-[0.08em] text-ink">
                        {w.name}
                      </span>
                      <span
                        className="rounded border px-1.5 py-0.5 font-display text-[7px] font-bold tracking-[0.14em]"
                        style={{
                          color: w.color,
                          borderColor: `${w.color}44`,
                          background: `${w.color}0f`,
                        }}
                      >
                        {w.tier}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted">
                      {l.tagline}
                    </div>
                  </div>
                  <div className="hidden shrink-0 gap-3 text-right sm:flex">
                    <div>
                      <div className="font-display text-[7px] tracking-[0.14em] text-muted">
                        DMG
                      </div>
                      <div className="font-display text-[11px] font-bold text-ink">
                        {w.damage * w.pellets}
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-[7px] tracking-[0.14em] text-muted">
                        MAG
                      </div>
                      <div className="font-display text-[11px] font-bold text-ink">
                        {w.mag}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 font-display text-[10px] font-semibold tracking-[0.24em] text-muted">
            <span className="h-3 w-[3px] bg-magenta" /> POWERUPS
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {POWER_IDS.map((id) => {
              const p = POWERUPS[id];
              return (
                <div
                  key={id}
                  className="rounded-xl border bg-white/[0.02] p-3"
                  style={{ borderColor: `${p.color}33` }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="grid h-7 w-7 place-items-center font-display text-[8px] font-bold"
                      style={{
                        color: p.color,
                        background: `${p.color}14`,
                        clipPath:
                          "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)",
                      }}
                    >
                      {p.glyph}
                    </span>
                    <div className="leading-tight">
                      <div
                        className="font-display text-[10px] font-bold tracking-[0.1em]"
                        style={{ color: p.color }}
                      >
                        {p.name}
                      </div>
                      <div className="font-display text-[8px] tracking-[0.12em] text-muted">
                        {p.duration}S
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-[10px] leading-snug text-muted">
                    {p.effect}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {[
            {
              t: "FRAG GRENADES",
              d: "Arc over cover. Red rings show the blast radius before it pops.",
              c: "#ff6b3d",
              icon: "bomb" as const,
            },
            {
              t: "EXPLOSIVE BARRELS",
              d: "Shoot to detonate. Blasts chain into nearby barrels.",
              c: "#ff8a3d",
              icon: "flame" as const,
            },
            {
              t: "SUPPLY DROPS",
              d: "Gold beacon every ~30s. Holds the Havoc Launcher and a powerup.",
              c: "#ffd166",
              icon: "gift" as const,
            },
          ].map((m) => (
            <div
              key={m.t}
              className="flex gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3"
            >
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                style={{ background: `${m.c}18`, color: m.c }}
              >
                <Icon name={m.icon} className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-[10px] font-bold tracking-[0.12em] text-ink">
                  {m.t}
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-muted">
                  {m.d}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-volt/20 bg-volt/[0.04] p-4">
          <div className="font-display text-xs font-bold tracking-[.14em] text-volt">
            PERFECT CYCLE
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Tap reload again while the marker crosses the green window. A
            perfect cycle finishes the reload instantly and stabilizes your next
            three shots. Miss the window and the normal reload continues. Short
            bursts also recover accuracy faster. Break contact for 5.5 seconds
            inside the safe zone to recharge your shield.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="font-display text-[10px] font-semibold tracking-[0.22em] text-ice">
              KEYBOARD + MOUSE
            </div>
            <div className="mt-3 space-y-2">
              {[
                ["W A S D", "Move"],
                ["MOUSE", "Aim · hold to fire"],
                ["SPACE / SHIFT", "Dash (brief i-frames)"],
                ["G / RIGHT CLICK", "Throw frag at cursor"],
                ["R", "Reload · tap again in green for a perfect cycle"],
                ["M", "Tactical atlas · mark a rally point"],
                ["V", "Switch close / spread squad formation"],
                ["ESC", "Pause / resume"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-3"
                >
                  <kbd className="rounded border border-white/15 bg-white/[0.05] px-1.5 py-1 font-display text-[9px] font-semibold tracking-wide text-ink/80">
                    {k}
                  </kbd>
                  <span className="font-display text-[9px] tracking-[0.1em] text-muted">
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="font-display text-[10px] font-semibold tracking-[0.22em] text-volt">
              TOUCH CONTROLS
            </div>
            <div className="mt-3 space-y-2">
              {[
                ["LEFT STICK", "Move"],
                ["FIRE", "Auto-aim & shoot"],
                ["DASH", "Dodge + close distance"],
                ["FRAG", "Lob grenade at nearest rival"],
                ["AUTO-AIM", "Always targeting nearest rival"],
                ["PAUSE", "Top-right button"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-3"
                >
                  <kbd className="rounded border border-white/15 bg-white/[0.05] px-1.5 py-1 font-display text-[9px] font-semibold tracking-wide text-ink/80">
                    {k}
                  </kbd>
                  <span className="font-display text-[9px] tracking-[0.1em] text-muted">
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-3 rounded-xl border border-volt/25 bg-volt/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-[12px] font-bold tracking-[0.14em] text-volt">
              READY. DROP IN.
            </div>
            <div className="mt-0.5 text-[11px] text-muted">
              Matches run about two minutes. Then you'll want one more.
            </div>
          </div>
          <Btn
            variant="primary"
            onClick={onStart}
            className="h-11 shrink-0 px-5"
          >
            <Icon name="play" className="h-4 w-4" /> START MATCH
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
