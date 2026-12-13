import {
  THREATS,
  type Threat,
  MUTATIONS,
  type MutationId,
} from "../game/expedition";
import { BuildSummary } from "./ExpeditionHUD";
import { useEffect, useMemo, useState } from "react";
import type { GameResult } from "../game/engine";
import { TIPS } from "../game/data";
import { MODES, type Playlist } from "../game/operations";
import { levelInfo, rankName, XP_PER_LEVEL } from "../game/profile";
import { AgentAvatar, Btn, Icon, Logo, Panel, agentById } from "./ui";
import { cn } from "../utils/cn";

export interface ScoreSyncState {
  state: "idle" | "saving" | "saved" | "error" | "practice";
  isNewBest?: boolean;
  bestScore?: number;
  rank?: number;
  message?: string;
}

export interface MatchSummary {
  unlockedThreat: Threat | null;
  discoveredNow: MutationId[];
  archiveCount: number;
  playlist: Playlist;
  result: GameResult;
  matchScore: number;
  bestSpree: number;
  xpEarned: number;
  creditsEarned: number;
  oldLevel: number;
  newLevel: number;
  totalXp: number;
  unlocked: string[];
  newBest: boolean;
  newBestKills: boolean;
  grade: string;
}

interface ResultsProps {
  onAscend: (t: Threat) => void;
  summary: MatchSummary;
  scoreSync: ScoreSyncState;
  agentId: string;
  onPlayAgain: () => void;
  onLobby: () => void;
}

function fmtTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 2.4,
        dur: 3.4 + Math.random() * 3,
        dx: `${(Math.random() - 0.5) * 260}px`,
        rot: `${Math.random() * 900 - 450}deg`,
        color: ["#c8ff3e", "#6ef7e6", "#ff4ecd", "#eaf2e8", "#ff8a3d"][i % 5],
        size: 4 + Math.random() * 5,
        round: i % 3 === 0,
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute top-0"
          style={
            {
              left: `${b.left}%`,
              width: b.size,
              height: b.round ? b.size : b.size * 0.45,
              background: b.color,
              borderRadius: b.round ? "50%" : "1px",
              animation: `nr-confetti ${b.dur}s linear ${b.delay}s infinite`,
              "--dx": b.dx,
              "--rot": b.rot,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default function Results({
  summary,
  scoreSync,
  agentId,
  onPlayAgain,
  onLobby,
  onAscend,
}: ResultsProps) {
  const { result } = summary;
  const agent = agentById(agentId);
  const level = levelInfo(summary.totalXp);
  const [bar, setBar] = useState(0);
  const [shown, setShown] = useState(false);
  const victory = result.victory;
  const accent = victory
    ? "#c8ff3e"
    : result.placement <= 8
      ? "#6ef7e6"
      : "#ff4ecd";
  const tip = useMemo(() => TIPS[Math.floor(Math.random() * TIPS.length)], []);

  useEffect(() => {
    const t1 = window.setTimeout(() => setShown(true), 60);
    const t2 = window.setTimeout(() => setBar(level.pct), 420);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [level.pct]);

  const gradeColor = summary.grade.startsWith("S")
    ? "#c8ff3e"
    : summary.grade === "A"
      ? "#6ef7e6"
      : summary.grade === "B"
        ? "#ff8a3d"
        : "#ff4ecd";

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-void">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-52 left-1/2 h-[620px] w-[820px] -translate-x-1/2 rounded-full blur-[140px]"
          style={{ background: `${accent}18` }}
        />
        <div className="absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-magenta/[0.06] blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            maskImage:
              "radial-gradient(ellipse at 50% 20%, black 0%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 50% 20%, black 0%, transparent 72%)",
          }}
        />
        <div className="absolute inset-0 bg-noise opacity-[0.035] mix-blend-overlay" />
      </div>
      {victory && <Confetti />}

      <div className="relative z-30 mx-auto flex min-h-[100dvh] max-w-[1080px] flex-col px-4 py-5 sm:px-6 sm:py-7">
        <header className="flex items-center justify-between gap-4">
          <Logo compact />
          <div className="flex items-center gap-3 font-display text-[9px] tracking-[0.2em] text-muted">
            <span className="hidden sm:inline">
              {MODES[summary.playlist].name.toUpperCase()} ·{" "}
              {MODES[summary.playlist].location.toUpperCase()}
            </span>
            <span className="rounded-md border border-white/10 px-2 py-1">
              MCWUT ARCADE
            </span>
          </div>
        </header>

        <div
          className={cn(
            "mt-6 transition-all duration-700 sm:mt-8",
            shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
          )}
        >
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 font-display text-[10px] font-semibold tracking-[0.36em] text-muted">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: accent }}
              />{" "}
              MATCH COMPLETE
            </div>
            <h1
              className="mt-2 font-display text-[clamp(34px,6.5vw,58px)] font-bold uppercase leading-none tracking-tight"
              style={{
                color: victory ? "#c8ff3e" : "#eaf2e8",
                textShadow: `0 0 60px ${accent}33`,
              }}
            >
              {victory
                ? result.expedition
                  ? "Squad champions"
                  : "Victory Royale"
                : result.placement <= 5
                  ? "So Close"
                  : result.placement <= 12
                    ? "Solid Drop"
                    : "Eliminated"}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-muted">
              {victory
                ? `${result.expedition ? "Seven rival squads" : "Twenty-three rivals"} outlasted. You own ${MODES[summary.playlist].location} — until the next drop.`
                : result.kills >= 5
                  ? `${result.kills} eliminations is a statement. One cleaner rotation and this is a win.`
                  : "The arena remembers nothing. Reload, reposition, and take the crown on the next drop."}
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-[0.95fr_1.05fr]">
            {/* placement */}
            <Panel className="relative overflow-hidden" glow={accent}>
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(120% 100% at 20% 0%, ${accent}20 0%, transparent 60%)`,
                }}
              />
              <div
                className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full border"
                style={{ borderColor: `${accent}22` }}
              />
              <div className="relative p-5 sm:p-6">
                <div className="flex items-start justify-between">
                  <span
                    className="rounded-md border px-2.5 py-1 font-display text-[9px] font-bold tracking-[0.2em]"
                    style={{
                      borderColor: `${accent}55`,
                      color: accent,
                      background: `${accent}10`,
                    }}
                  >
                    {victory
                      ? "CHAMPION"
                      : result.expedition
                        ? result.placement <= 3
                          ? "FINAL THREE"
                          : "SQUAD ELIMINATED"
                        : result.placement <= 8
                          ? "TOP 8"
                          : "KNOCKED OUT"}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[9px] tracking-[0.16em] text-muted">
                      GRADE
                    </span>
                    <span
                      className="grid h-9 w-9 place-items-center rounded-lg border font-display text-lg font-bold"
                      style={{
                        borderColor: `${gradeColor}55`,
                        color: gradeColor,
                        background: `${gradeColor}12`,
                      }}
                    >
                      {summary.grade}
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex items-end gap-2">
                  <span
                    className="font-display text-[clamp(70px,13vw,112px)] font-bold leading-[0.8] tracking-tight"
                    style={{ color: accent }}
                  >
                    #{result.placement}
                  </span>
                  <div className="mb-1.5 leading-tight">
                    <div className="font-display text-[10px] font-semibold tracking-[0.2em] text-muted">
                      PLACE
                    </div>
                    <div className="font-display text-[12px] tracking-[0.14em] text-ink/70">
                      OF {result.total}{" "}
                      {result.expedition ? "SQUADS" : "OPERATIVES"}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
                  <AgentAvatar agent={agent} size={46} />
                  <div className="min-w-0 flex-1">
                    <div
                      className="font-display text-[13px] font-bold tracking-[0.12em]"
                      style={{ color: agent.color }}
                    >
                      {agent.name}
                    </div>
                    <div className="truncate font-display text-[9px] tracking-[0.14em] text-muted">
                      {agent.perk} · {agent.title.toUpperCase()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-[8px] tracking-[0.16em] text-muted">
                      SURVIVED
                    </div>
                    <div className="font-display text-sm font-bold tabular-nums text-ink">
                      {fmtTime(result.time)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: "ELIMS", value: result.kills, color: "#c8ff3e" },
                    { label: "DAMAGE", value: result.damage, color: "#6ef7e6" },
                    {
                      label: "POWERUPS",
                      value: result.powerups,
                      color: "#ff4ecd",
                    },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.025] p-2.5"
                    >
                      <div className="font-display text-[8px] tracking-[0.16em] text-muted">
                        {s.label}
                      </div>
                      <div
                        className="mt-1 font-display text-xl font-bold leading-none"
                        style={{ color: s.color }}
                      >
                        {s.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {victory && (
                    <span className="rounded border border-volt/30 bg-volt/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-volt">
                      W CHAMPION
                    </span>
                  )}
                  {summary.newBest && (
                    <span className="rounded border border-ice/30 bg-ice/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-ice">
                      NEW BEST PLACE
                    </span>
                  )}
                  {summary.newBestKills && (
                    <span className="rounded border border-magenta/30 bg-magenta/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-magenta">
                      PERSONAL BEST ELIMS
                    </span>
                  )}
                  {result.kills >= 8 && (
                    <span className="rounded border border-ember/30 bg-ember/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-ember">
                      SLAYER
                    </span>
                  )}
                  {result.explosiveKills > 0 && (
                    <span className="rounded border border-[#ffd166]/30 bg-[#ffd166]/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-[#ffd166]">
                      DEMOLITION ×{result.explosiveKills}
                    </span>
                  )}
                  {result.barrels >= 3 && (
                    <span className="rounded border border-ember/30 bg-ember/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-ember">
                      PYROMANIAC · {result.barrels} BARRELS
                    </span>
                  )}
                  {result.powerups >= 3 && (
                    <span className="rounded border border-magenta/30 bg-magenta/10 px-2 py-1 font-display text-[8px] tracking-[0.14em] text-magenta">
                      SUPERCHARGED
                    </span>
                  )}
                  {result.kills === 0 && (
                    <span className="rounded border border-white/15 bg-white/[0.04] px-2 py-1 font-display text-[8px] tracking-[0.14em] text-muted">
                      PACIFIST RUN
                    </span>
                  )}
                </div>
              </div>
            </Panel>

            {/* progression */}
            <div className="space-y-4">
              <Panel className="p-5" glow={scoreSync.isNewBest ? "#c8ff3e" : undefined}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[10px] font-semibold tracking-[0.22em] text-muted">
                    MCWUT ARCADE SCORE
                  </span>
                  {scoreSync.isNewBest ? (
                    <span className="rounded-md border border-volt/40 bg-volt/15 px-2 py-0.5 font-display text-[9px] font-bold tracking-[0.16em] text-volt">
                      NEW PERSONAL BEST
                    </span>
                  ) : scoreSync.state === "saved" && scoreSync.rank ? (
                    <span className="rounded-md border border-ice/30 bg-ice/10 px-2 py-0.5 font-display text-[9px] font-bold tracking-[0.16em] text-ice">
                      GLOBAL RANK #{scoreSync.rank}
                    </span>
                  ) : null}
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-4">
                  <div className="font-display text-3xl font-bold tabular-nums text-volt">
                    {summary.playlist === "range"
                      ? "PRACTICE"
                      : summary.matchScore.toLocaleString()}
                  </div>
                  <div className="text-right font-display text-[10px] tracking-[0.14em] text-muted">
                    {summary.bestSpree > 0
                      ? `MAX STREAK ×${summary.bestSpree}`
                      : `${result.kills} ELIMS`}
                  </div>
                </div>
                <p className="mt-2 mb-0 text-[11px] text-muted">
                  {scoreSync.state === "practice"
                    ? "Firing Range runs do not post to Global High Scores."
                    : scoreSync.state === "saving"
                      ? "Saving score to Global High Scores…"
                      : scoreSync.state === "saved"
                        ? `Recorded on leaderboard · Your best: ${(scoreSync.bestScore ?? summary.matchScore).toLocaleString()} pts${scoreSync.rank ? ` (#${scoreSync.rank})` : ""}`
                        : scoreSync.state === "error"
                          ? scoreSync.message || "Could not sync leaderboard score."
                          : "Ready for Global High Scores."}
                </p>
              </Panel>

              <Panel className="p-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] font-semibold tracking-[0.22em] text-muted">
                    BATTLE PASS XP
                  </span>
                  <span className="flex items-center gap-1 rounded-md border border-volt/25 bg-volt/[0.08] px-2 py-1 font-display text-[10px] font-bold tracking-wide text-volt">
                    +{summary.xpEarned} XP
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.04]">
                    <span className="absolute top-1.5 font-display text-[7px] tracking-[0.16em] text-muted">
                      LVL
                    </span>
                    <span className="font-display text-2xl font-bold text-ink">
                      {level.level}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[11px] font-bold tracking-[0.14em] text-ink">
                        {rankName(level.level)}
                      </span>
                      <span className="font-display text-[9px] tabular-nums text-muted">
                        {level.into} / {XP_PER_LEVEL} XP
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-volt-dim to-volt transition-[width] duration-[1400ms] ease-out"
                          style={{
                            width: `${bar}%`,
                            boxShadow: "0 0 18px rgba(200,255,62,0.5)",
                          }}
                        />
                      </div>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted">
                      <span>
                        {XP_PER_LEVEL - level.into} XP to level{" "}
                        {level.level + 1}
                      </span>
                      <span className="flex items-center gap-1 text-volt">
                        <Icon name="bolt" className="h-3 w-3" /> {level.pct}%
                      </span>
                    </div>
                  </div>
                </div>

                {summary.newLevel > summary.oldLevel && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-volt/30 bg-gradient-to-r from-volt/[0.13] to-transparent p-3 anim-pop">
                    <div className="flex items-center gap-2 font-display text-[10px] font-bold tracking-[0.2em] text-volt">
                      <Icon name="spark" className="h-4 w-4" /> LEVEL UP ·{" "}
                      {summary.newLevel}
                    </div>
                    <div className="mt-1 text-[11px] text-white/70">
                      {summary.unlocked.length > 0
                        ? `${summary.unlocked.join(", ")} unlocked in your operative roster.`
                        : "New rank reached. Keep climbing the ladder."}
                    </div>
                  </div>
                )}
              </Panel>

              <div className="grid grid-cols-2 gap-4">
                <Panel className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[8px] font-semibold tracking-[0.2em] text-muted">
                      CREDITS EARNED
                    </span>
                    <Icon name="gift" className="h-4 w-4 text-volt" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-volt">
                    +{summary.creditsEarned}
                  </div>
                  <div className="mt-1 text-[10px] text-muted">
                    Unlock field mods in the Armory
                  </div>
                </Panel>
                <Panel className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[8px] font-semibold tracking-[0.2em] text-muted">
                      ELIMS TO NEXT
                    </span>
                    <Icon name="skull" className="h-4 w-4 text-magenta" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-ink">
                    {Math.max(0, 3 - result.kills)}
                  </div>
                  <div className="mt-1 text-[10px] text-muted">
                    For the 3-elim mission reward
                  </div>
                </Panel>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <Icon
                  name="spark"
                  className="mt-0.5 h-4 w-4 shrink-0 text-ice"
                />
                <p className="text-[11px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink/80">
                    NEXT DROP INTEL:{" "}
                  </span>
                  {tip}
                </p>
              </div>
            </div>
          </div>

          {result.expedition && (
            <section className="ex-run-recap">
              <div className="ex-recap-title">
                <div>
                  <span className="ex-eyebrow">
                    FIRETEAM ECHO / RUN #{result.expedition.seed}
                  </span>
                  <h2>Expedition debrief</h2>
                </div>
                <span>
                  {result.expedition.squadKills} SQUAD ELIMS ·{" "}
                  {result.expedition.sectors}/6 SECTORS
                </span>
              </div>
              <BuildSummary build={result.expedition.build} />
              <div className="ex-recap-members">
                {result.expedition.members.map((e, i) => (
                  <div key={i}>
                    <img alt="" src={`./images/${e.agent}-avatar.webp`} />
                    <b>{e.agent}</b>
                    <span>{e.kills} ELIMS</span>
                  </div>
                ))}
              </div>
              <div className="ex-recap-research">
                <strong>
                  {summary.discoveredNow.length
                    ? `+${summary.discoveredNow.length} new discoveries`
                    : "Field research logged"}
                </strong>
                <span>
                  {summary.archiveCount}/12 archived ·{" "}
                  {summary.archiveCount < 4
                    ? `${4 - summary.archiveCount} more for an extra redraw`
                    : summary.archiveCount < 8
                      ? `${8 - summary.archiveCount} more for a third redraw`
                      : "All redraw bonuses unlocked"}
                </span>
              </div>
              {result.expedition.apex && (
                <p className="ex-apex-result">
                  APEX EVOLUTION /{" "}
                  {MUTATIONS[result.expedition.apex].name.toUpperCase()}
                </p>
              )}
            </section>
          )}
          {summary.unlockedThreat && (
            <div className="ex-threat-unlock">
              <Icon name="trophy" />
              <div>
                <span className="ex-eyebrow">NEW THREAT UNLOCKED</span>
                <b>{THREATS[summary.unlockedThreat].name} expedition</b>
                <small>
                  Stronger rivals, faster storm, +
                  {Math.round((THREATS[summary.unlockedThreat].xp - 1) * 100)}%
                  XP.
                </small>
              </div>
              <button onClick={() => onAscend(summary.unlockedThreat!)}>
                TAKE THE CHALLENGE <Icon name="arrow" />
              </button>
            </div>
          )}
          {/* one more time */}
          <div className="mt-5 flex flex-col items-center gap-3">
            <button
              onClick={onPlayAgain}
              className="group relative flex h-[66px] w-full max-w-[460px] items-center justify-between overflow-hidden rounded-xl border border-volt bg-volt px-5 text-black shadow-[0_18px_60px_-20px_rgba(200,255,62,0.8)] transition-all hover:bg-[#d8ff72] active:scale-[0.99]"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="flex items-center gap-3 font-display text-[15px] font-bold uppercase tracking-[0.14em]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-black/15">
                  <Icon name="refresh" className="h-4 w-4" />
                </span>
                One more time
              </span>
              <span className="flex items-center gap-1.5 font-display text-[9px] font-semibold tracking-[0.16em] opacity-70">
                PRESS ENTER <Icon name="arrow" className="h-4 w-4" />
              </span>
            </button>
            <div className="flex items-center gap-3">
              <Btn variant="ghost" onClick={onLobby} className="h-10 px-5">
                <Icon name="grid" className="h-3.5 w-3.5" /> LOBBY
              </Btn>
              <span className="font-display text-[9px] tracking-[0.16em] text-muted">
                {victory ? "DEFEND THE CROWN" : "THE LOBBY IS WAITING"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-4 font-display text-[8px] tracking-[0.18em] text-muted/70">
            <span>
              {result.expedition
                ? "XP: PLACEMENT + COMBAT + MUTATIONS + EXPLORATION · THREAT MULTIPLIER"
                : "XP: PLACEMENT + ELIMINATIONS + POWERUPS + BARRELS"}
            </span>
            <span className="hidden sm:inline">·</span>
            <span>
              {result.expedition
                ? `SQUAD EXPEDITION · ${THREATS[result.expedition.threat].name.toUpperCase()}`
                : "SOLO DEPLOYMENT"}{" "}
              · WILD FRONTIER
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-volt" />{" "}
              {level.totalXp.toLocaleString()} TOTAL XP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
