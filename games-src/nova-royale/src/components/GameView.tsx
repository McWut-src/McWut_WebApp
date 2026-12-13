import type {
  AgentId,
  DistrictId,
  MutationId,
  Threat,
} from "../game/expedition";
import { DraftScreen, SquadReadout, DownedOverlay } from "./ExpeditionHUD";
import ExpeditionAtlas from "./ExpeditionAtlas";
import { useEffect, useRef, useState } from "react";
import { GameEngine, type GameResult, type HudSnapshot } from "../game/engine";
import { WEAPONS, type WeaponId } from "../game/data";
import {
  MODES,
  WEAPON_IDS,
  type ModId,
  type Playlist,
} from "../game/operations";
import { AgentAvatar, Icon, WeaponGlyph, agentById } from "./ui";
import { cn } from "../utils/cn";

interface GameViewProps {
  threat: Threat;
  wingmen: [AgentId, AgentId];
  sector: DistrictId;
  known: MutationId[];
  playlist: Playlist;
  initialWeapon: WeaponId;
  mod: ModId;
  agentId: string;
  sound: boolean;
  fx: boolean;
  pauseSignal?: number;
  onToggleFx: () => void;
  onEnd: (r: GameResult) => void;
  onExit: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
}

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function HudBar({
  value,
  max,
  color,
  track = "rgba(255,255,255,0.12)",
  height = 8,
}: {
  value: number;
  max: number;
  color: string;
  track?: string;
  height?: number;
}) {
  return (
    <div
      className="w-full overflow-hidden rounded-sm"
      style={{ height, background: track }}
    >
      <div
        className="h-full rounded-sm transition-[width] duration-150"
        style={{
          width: `${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%`,
          background: color,
          boxShadow: `0 0 12px ${color}66`,
        }}
      />
    </div>
  );
}

function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef(false);

  const update = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const max = r.width / 2 - 22;
    const d = Math.hypot(dx, dy);
    if (d > max) {
      dx = (dx / d) * max;
      dy = (dy / d) * max;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / max, dy / max);
  };

  const stop = () => {
    active.current = false;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(e) => {
        active.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (active.current) update(e.clientX, e.clientY);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={() => active.current && stop()}
      className="pointer-events-auto relative h-[124px] w-[124px] touch-none select-none rounded-full border border-white/20 bg-black/35 backdrop-blur-sm"
      style={{
        boxShadow: "inset 0 0 30px rgba(0,0,0,0.5), 0 0 0 6px rgba(0,0,0,0.15)",
      }}
    >
      <div className="absolute inset-3 rounded-full border border-dashed border-white/10" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-1 opacity-30">
          <Icon name="chevron" className="h-4 w-4 rotate-180 text-white" />
          <div className="flex items-center gap-7">
            <Icon name="chevron" className="h-4 w-4 rotate-90 text-white" />
            <div className="h-2 w-2 rounded-full bg-white/50" />
            <Icon name="chevron" className="h-4 w-4 -rotate-90 text-white" />
          </div>
          <Icon name="chevron" className="h-4 w-4 text-white" />
        </div>
      </div>
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[52px] w-[52px] rounded-full border border-volt/50 bg-gradient-to-br from-volt/30 to-volt/5 backdrop-blur"
        style={{
          transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
          boxShadow: "0 0 24px rgba(200,255,62,0.25)",
        }}
      >
        <div className="absolute inset-1.5 rounded-full border border-white/20" />
      </div>
    </div>
  );
}

function TouchButton({
  label,
  children,
  onDown,
  onUp,
  disabled,
  className,
  size = 76,
}: {
  label?: string;
  children: React.ReactNode;
  onDown: () => void;
  onUp: () => void;
  disabled?: boolean;
  className?: string;
  size?: number;
}) {
  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1.5">
      {label && (
        <span className="font-display text-[8px] font-semibold tracking-[0.2em] text-white/40">
          {label}
        </span>
      )}
      <button
        disabled={disabled}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          onDown();
        }}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
        onContextMenu={(e) => e.preventDefault()}
        className={cn(
          "grid touch-none select-none place-items-center rounded-full border backdrop-blur-sm transition active:scale-95 disabled:opacity-35",
          className,
        )}
        style={{ width: size, height: size }}
      >
        {children}
      </button>
    </div>
  );
}

export default function GameView({
  wingmen,
  sector,
  playlist,
  known,
  threat,
  initialWeapon,
  mod,
  agentId,
  sound,
  fx,
  pauseSignal,
  onToggleFx,
  onEnd,
  onExit,
  onRestart,
  onToggleSound,
}: GameViewProps) {
  const arena = MODES[playlist];
  const practice = playlist === "range";
  const initialLives = useRef({ hp: 0, shield: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [banner, setBanner] = useState<{
    id: number;
    title: string;
    sub: string;
    color: string;
  } | null>(null);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  const [snap, setSnap] = useState<HudSnapshot | null>(null);
  const [paused, setPaused] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const atlasRef = useRef(false);
  atlasRef.current = atlasOpen;
  const agent = agentById(snap?.expedition?.crew[0]?.agent ?? agentId);
  const [streak, setStreak] = useState<{ label: string; id: number } | null>(
    null,
  );
  const [isTouch, setIsTouch] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.innerWidth < 820),
  );

  useEffect(() => {
    const detect = () =>
      setIsTouch(
        window.matchMedia("(pointer: coarse)").matches ||
          window.innerWidth < 820,
      );
    window.addEventListener("resize", detect);
    return () => window.removeEventListener("resize", detect);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new GameEngine(canvasRef.current, {
      agent: agentId,
      wingmen,
      sector,
      playlist,
      threat,
      initialWeapon,
      mod,
      sound,
      fx,
      fxCanvas: fxCanvasRef.current,
      mobile: isTouch,
      onSnapshot: setSnap,
      onEnd: (r) => endRef.current(r),
      research: known.length,
      onMapRequest: () => setAtlasOpen((v) => !v),
      onPauseRequest: () => {
        if (atlasRef.current) setAtlasOpen(false);
        else setPaused((v) => !v);
      },
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentId]);

  useEffect(() => {
    engineRef.current?.setPaused(paused || atlasOpen);
    if (paused || atlasOpen) {
      engineRef.current?.setMove(0, 0);
      engineRef.current?.setFiring(false);
    }
  }, [paused, atlasOpen]);

  useEffect(() => {
    engineRef.current?.setTouchMode(isTouch);
  }, [isTouch]);

  useEffect(() => {
    engineRef.current?.setSound(sound);
  }, [sound]);

  useEffect(() => {
    engineRef.current?.setFx(fx);
  }, [fx]);

  useEffect(() => {
    const a = snap?.announce;
    if (!a) {
      setBanner(null);
      return;
    }
    setBanner(a);
    const id = window.setTimeout(
      () => setBanner((b) => (b?.id === a.id ? null : b)),
      2300,
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap?.announce?.id]);

  useEffect(() => {
    if (!snap || snap.spree < 2) {
      setStreak(null);
      return;
    }
    setStreak({ label: snap.spreeLabel, id: Date.now() });
    const id = window.setTimeout(() => setStreak(null), 2000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap?.spree]);

  useEffect(() => {
    if (snap?.phase === "over") setPaused(false);
  }, [snap?.phase]);

  useEffect(() => {
    if (pauseSignal && snap?.phase !== "over") {
      setPaused(true);
    }
  }, [pauseSignal, snap?.phase]);

  const [damagePulse, setDamagePulse] = useState(0);
  useEffect(() => {
    if (!snap) return;
    const before = initialLives.current;
    if (
      snap.phase === "live" &&
      before.hp > 0 &&
      (snap.hp < before.hp || snap.shield < before.shield)
    )
      setDamagePulse((v) => v + 1);
    initialLives.current = { hp: snap.hp, shield: snap.shield };
  }, [snap?.hp, snap?.shield, snap?.phase]);
  const hpPct = snap ? (snap.hp / snap.maxHp) * 100 : 100;
  const lowHp = !!snap && hpPct < 38;
  const dashReady = snap ? snap.dashReady : 0;
  const wdef = snap ? WEAPONS[snap.weapon] : WEAPONS.pistol;

  return (
    <div className="nr-game fixed inset-0 z-50 h-[100dvh] w-full touch-none select-none overflow-hidden bg-[#040806]">
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full",
          !isTouch && "cursor-none",
        )}
      />
      <canvas
        ref={fxCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ display: "none" }}
      />

      {/* CSS fallback atmosphere when shaders are off */}
      {!fx && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(3,6,4,0.55)_100%)]" />
          <div
            key={damagePulse}
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: "inset 0 0 120px rgba(255,40,60,0.55)",
              animation:
                damagePulse > 0 ? "nr-damage 0.45s ease-out forwards" : "none",
              opacity: 0,
            }}
          />
          {lowHp && snap?.phase !== "over" && (
            <div className="pointer-events-none absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(255,30,70,0.22)_100%)]" />
          )}
          {snap?.outside && snap.phase !== "over" && (
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(255,78,205,0.25)_100%)]" />
          )}
        </>
      )}

      {practice && snap?.phase === "live" && (
        <>
          <div className="nr-range-head">
            <div>
              <span className="nr-label">SIM BAY 03 / TRAINING</span>
              <h2>FIRING RANGE</h2>
            </div>
            <div className="nr-range-score">
              <span>
                <b>{snap.kills}</b>TARGETS DOWN
              </span>
              <span>
                <b>
                  {snap.roundsFired
                    ? Math.round((snap.roundsHit / snap.roundsFired) * 100)
                    : 0}
                  %
                </b>
                ACCURACY
              </span>
            </div>
            <button onClick={onExit} className="nr-outline">
              Leave range <Icon name="close" />
            </button>
          </div>
          <div className="nr-range-kit">
            <span className="nr-label">TEST WEAPON</span>
            {WEAPON_IDS.map((id, i) => (
              <button
                aria-pressed={snap.weapon === id}
                className={snap.weapon === id ? "active" : ""}
                key={id}
                onClick={() => engineRef.current?.equipRangeWeapon(id)}
              >
                <kbd>{i + 1}</kbd>
                {WEAPONS[id].short}
              </button>
            ))}
          </div>
        </>
      )}
      {snap?.expedition && snap.phase === "live" && !paused && !atlasOpen && (
        <>
          <DownedOverlay run={snap.expedition} />
          {snap.expedition.draft && (
            <DraftScreen
              run={snap.expedition}
              known={known}
              onChoose={(id) => engineRef.current?.chooseMutation(id)}
              onReroll={() => engineRef.current?.rerollMutation()}
              onPause={() => setPaused(true)}
            />
          )}
        </>
      )}
      {atlasOpen && snap && (
        <ExpeditionAtlas
          initial={sector}
          snap={snap}
          onClose={() => setAtlasOpen(false)}
          onChoose={(id) => {
            engineRef.current?.markSector(id);
            setAtlasOpen(false);
          }}
        />
      )}
      {snap?.waypoint && !paused && !atlasOpen && !snap.expedition?.draft && (
        <div className="ex-waypoint-hud">
          <Icon name="map" /> {snap.waypoint.name}{" "}
          <b>
            {Math.round(
              Math.hypot(
                snap.waypoint.x - (snap.dots.find((d) => d.you)?.x ?? 0),
                snap.waypoint.y - (snap.dots.find((d) => d.you)?.y ?? 0),
              ),
            )}{" "}
            u
          </b>
        </div>
      )}
      {/* active powerups */}
      {snap && snap.buffs.length > 0 && snap.phase === "live" && (
        <div className="pointer-events-none absolute left-1/2 top-[86px] z-10 flex -translate-x-1/2 gap-2 sm:top-[92px]">
          {snap.buffs.map((b) => {
            const pct = b.remaining / b.total;
            const urgent = b.remaining < 2.5;
            return (
              <div
                key={b.id}
                className={cn(
                  "anim-pop flex items-center gap-2 rounded-lg border bg-black/60 py-1 pl-1 pr-2.5 backdrop-blur-md",
                  urgent && "anim-blink",
                )}
                style={{
                  borderColor: `${b.color}66`,
                  boxShadow: `0 0 24px -8px ${b.color}`,
                }}
              >
                <div className="relative grid h-8 w-8 place-items-center">
                  <svg
                    viewBox="0 0 36 36"
                    className="absolute inset-0 h-full w-full -rotate-90"
                  >
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke={b.color}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${pct * 94.2} 94.2`}
                    />
                  </svg>
                  <span
                    className="font-display text-[8px] font-bold"
                    style={{ color: b.color }}
                  >
                    {b.glyph}
                  </span>
                </div>
                <div className="leading-none">
                  <div
                    className="font-display text-[9px] font-bold tracking-[0.14em]"
                    style={{ color: b.color }}
                  >
                    {b.name}
                  </div>
                  <div className="mt-1 font-display text-[9px] tabular-nums text-white/60">
                    {b.remaining.toFixed(1)}s
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* announcement banner */}
      {banner && snap?.phase === "live" && (
        <div
          key={banner.id}
          className="pointer-events-none absolute left-1/2 top-[33%] z-20 -translate-x-1/2 text-center anim-pop"
        >
          <div
            className="mx-auto mb-2 h-[2px] w-16"
            style={{
              background: banner.color,
              boxShadow: `0 0 16px ${banner.color}`,
            }}
          />
          <div
            className="whitespace-nowrap font-display text-3xl font-bold uppercase tracking-[0.08em] sm:text-4xl"
            style={{
              color: banner.color,
              textShadow: `0 0 30px ${banner.color}aa`,
            }}
          >
            {banner.title}
          </div>
          <div className="mt-1 whitespace-nowrap font-display text-[10px] font-semibold tracking-[0.24em] text-white/75">
            {banner.sub.toUpperCase()}
          </div>
        </div>
      )}

      {!practice && snap && snap.phase !== "drop" && snap.phase !== "over" && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 pt-[max(12px,env(safe-area-inset-top))] sm:p-5">
          {/* left: alive + zone */}
          <div className="flex flex-col gap-2">
            <div className="flex items-stretch overflow-hidden rounded-lg border border-white/15 bg-black/55 backdrop-blur-md">
              <div className="flex flex-col justify-center px-3 py-2">
                <div className="flex items-center gap-1.5 font-display text-[8px] font-semibold tracking-[0.22em] text-muted">
                  <Icon name="users" className="h-3 w-3" />{" "}
                  {snap.expedition ? "SQUADS" : "ALIVE"}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-2xl font-bold leading-none text-ink">
                    {snap.expedition?.squads ?? snap.alive}
                  </span>
                  <span className="font-display text-[10px] text-muted">
                    / {snap.expedition ? 8 : snap.total}
                  </span>
                </div>
              </div>
              <div className="my-2 w-px bg-white/15" />
              <div className="flex flex-col justify-center px-3 py-2">
                <div className="flex items-center gap-1.5 font-display text-[8px] font-semibold tracking-[0.2em] text-muted">
                  {snap.expedition ? "TEAM ELIMS" : "KILLS"}
                </div>
                <div className="font-display text-xl font-bold leading-tight text-volt">
                  {snap.expedition?.teamKills ?? snap.kills}
                </div>
              </div>
            </div>
            <div
              className={cn(
                "flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-display text-[9px] font-semibold tracking-[0.14em] backdrop-blur-md",
                snap.closing
                  ? "border-magenta/40 bg-magenta/15 text-magenta"
                  : "border-ice/25 bg-ice/10 text-ice",
              )}
            >
              <Icon
                name="bolt"
                className={cn("h-3 w-3", snap.closing && "animate-pulse")}
              />
              <span>
                {snap.outside
                  ? "STORM DAMAGE"
                  : snap.closing
                    ? "ZONE CLOSING"
                    : "ZONE HOLDS"}
              </span>
              <span className="tabular-nums text-white/85">
                {Math.floor(snap.nextIn / 60)}:
                {String(snap.nextIn % 60).padStart(2, "0")}
              </span>
            </div>
            {snap.expedition ? (
              <SquadReadout
                run={snap.expedition}
                onFormation={() => engineRef.current?.toggleFormation()}
              />
            ) : (
              <div className="hidden flex-col gap-1 rounded-md border border-white/10 bg-black/40 px-2.5 py-2 backdrop-blur-md sm:flex">
                <span className="font-display text-[8px] font-semibold tracking-[0.2em] text-muted">
                  TOP KILLERS
                </span>
                {snap.top.slice(0, 3).map((t, i) => (
                  <div
                    key={`${t.name}-${i}`}
                    className="flex items-center gap-2"
                  >
                    <span
                      className={cn(
                        "w-3 font-display text-[9px]",
                        t.you ? "text-volt" : "text-muted",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={cn(
                        "max-w-[86px] truncate font-display text-[10px] tracking-wide",
                        t.you ? "text-volt" : "text-white/70",
                      )}
                    >
                      {t.you ? "YOU" : t.name}
                    </span>
                    <span className="ml-auto font-display text-[10px] font-bold text-white/80">
                      {t.kills}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* center: timer */}
          <div className="hidden flex-col items-center gap-1 rounded-lg border border-white/10 bg-black/40 px-4 py-2 backdrop-blur-md sm:flex">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-volt" />
              <span className="font-display text-[8px] font-semibold tracking-[0.24em] text-muted">
                {snap?.expedition
                  ? snap.district.toUpperCase()
                  : arena.location.toUpperCase()}
              </span>
            </div>
            <span className="font-display text-lg font-bold leading-none tabular-nums tracking-wider text-ink">
              {fmtTime(snap.time)}
            </span>
            <span className="font-display text-[8px] tracking-[0.18em] text-muted">
              PHASE {snap.zonePhase} · {snap.zoneDamage} DPS
            </span>
          </div>

          {/* right: minimap + utilities */}
          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-1.5">
              <button
                title="Open tactical map (M)"
                onClick={() => setAtlasOpen(true)}
                className="pointer-events-auto grid h-8 w-8 place-items-center rounded-md border border-white/15 bg-black/55 text-white/70"
              >
                <Icon name="map" className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={onToggleSound}
                className="pointer-events-auto grid h-8 w-8 place-items-center rounded-md border border-white/15 bg-black/55 text-white/70 backdrop-blur-md transition hover:text-white"
                title="Toggle sound"
              >
                <Icon name={sound ? "sound" : "mute"} className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setPaused(true)}
                className="pointer-events-auto grid h-8 w-8 place-items-center rounded-md border border-white/15 bg-black/55 text-white/70 backdrop-blur-md transition hover:text-white"
                title="Pause (Esc)"
              >
                <Icon name="pause" className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="relative overflow-hidden rounded-lg border border-white/15 bg-[#060b09]/90 p-1.5 backdrop-blur-md">
              <div className="relative aspect-[11/7] w-[112px] overflow-hidden rounded-sm bg-[#0a1310] sm:w-[148px]">
                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(200,255,62,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(200,255,62,0.15) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
                {snap.obstacles.map((w, i) => (
                  <div
                    key={i}
                    className="absolute bg-white/25"
                    style={{
                      left: `${(w.x / snap.world.w) * 100}%`,
                      top: `${(w.y / snap.world.h) * 100}%`,
                      width: `${(w.w / snap.world.w) * 100}%`,
                      height: `${(w.h / snap.world.h) * 100}%`,
                    }}
                  />
                ))}
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-ice/60"
                  style={{
                    left: `${(snap.zone.x / snap.world.w) * 100}%`,
                    top: `${(snap.zone.y / snap.world.h) * 100}%`,
                    width: `${((snap.zone.r * 2) / snap.world.w) * 100}%`,
                    height: `${((snap.zone.r * 2) / snap.world.h) * 100}%`,
                    background: "rgba(110,247,230,0.06)",
                  }}
                />
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/40"
                  style={{
                    left: `${(snap.zone.x / snap.world.w) * 100}%`,
                    top: `${(snap.zone.y / snap.world.h) * 100}%`,
                    width: `${((snap.zone.nr * 2) / snap.world.w) * 100}%`,
                    height: `${((snap.zone.nr * 2) / snap.world.h) * 100}%`,
                  }}
                />
                {snap.expedition?.relays
                  .filter((r) => !r.claimed)
                  .map((r, i) => (
                    <span
                      key={"r" + i}
                      className="ex-relay-dot"
                      style={{
                        left: `${(r.x / snap.world.w) * 100}%`,
                        top: `${(r.y / snap.world.h) * 100}%`,
                      }}
                    />
                  ))}
                {snap.waypoint && (
                  <span
                    className="ex-rally-dot"
                    style={{
                      left: `${(snap.waypoint.x / snap.world.w) * 100}%`,
                      top: `${(snap.waypoint.y / snap.world.h) * 100}%`,
                    }}
                  >
                    ◇
                  </span>
                )}
                {snap.pickups.map((p, i) => (
                  <span
                    key={`p${i}`}
                    className="absolute z-[5] h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rotate-45"
                    style={{
                      left: `${(p.x / snap.world.w) * 100}%`,
                      top: `${(p.y / snap.world.h) * 100}%`,
                      background: p.color,
                      boxShadow: `0 0 5px ${p.color}`,
                    }}
                  />
                ))}
                {snap.drop && (
                  <span
                    className="absolute z-30 grid h-3 w-3 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-sm border border-[#ffd166] bg-[#ffd166]/30 anim-blink"
                    style={{
                      left: `${(snap.drop.x / snap.world.w) * 100}%`,
                      top: `${(snap.drop.y / snap.world.h) * 100}%`,
                      boxShadow: "0 0 10px #ffd166",
                    }}
                  />
                )}
                {snap.dots
                  .filter((d) => d.alive)
                  .map((d, i) => (
                    <span
                      key={i}
                      className={cn(
                        "absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full",
                        d.you && "z-20 ring-2 ring-white/60",
                      )}
                      style={{
                        left: `${(d.x / snap.world.w) * 100}%`,
                        top: `${(d.y / snap.world.h) * 100}%`,
                        width: d.you ? 7 : 4,
                        height: d.you ? 7 : 4,
                        background: d.you
                          ? agent.color
                          : d.ally
                            ? "#9ee7e2"
                            : d.color,
                        boxShadow: d.you ? `0 0 8px ${d.color}` : undefined,
                      }}
                    />
                  ))}
                <span className="absolute left-1 top-0.5 font-display text-[7px] font-bold text-white/35">
                  N
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between px-0.5">
                <span className="font-display text-[7px] tracking-[0.14em] text-white/40">
                  {arena.location.toUpperCase()}
                </span>
                <span className="flex items-center gap-1 font-display text-[7px] tracking-wide text-white/40">
                  <span className="h-1 w-1 rounded-full bg-volt" /> YOU
                </span>
              </div>
            </div>

            {/* kill feed */}
            <div className="flex w-[160px] flex-col items-end gap-1 sm:w-[230px]">
              {snap.feed.map((f) => (
                <div
                  key={f.id}
                  className="anim-slide-in flex max-w-full items-center gap-1.5 rounded border border-white/10 bg-black/55 px-2 py-1 backdrop-blur-md"
                >
                  {f.kind === "kill" ? (
                    <>
                      <span style={{ color: f.color }} className="shrink-0">
                        <Icon name="crosshair" className="h-2.5 w-2.5" />
                      </span>
                      <span
                        className="truncate font-display text-[9px] font-semibold tracking-wide"
                        style={{ color: f.color }}
                      >
                        {f.text.split("▸")[0]}
                      </span>
                      <span className="text-white/30">▸</span>
                      <span className="truncate font-display text-[9px] text-white/60">
                        {f.text.split("▸")[1]}
                      </span>
                    </>
                  ) : (
                    <>
                      <Icon
                        name="spark"
                        className="h-2.5 w-2.5 shrink-0 text-volt"
                      />
                      <span className="truncate font-display text-[9px] tracking-wide text-white/75">
                        {f.text}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* streak banner */}
      {streak && (
        <div
          key={streak.id}
          className="pointer-events-none absolute left-1/2 top-[24%] z-20 -translate-x-1/2 text-center anim-pop"
        >
          <div className="font-display text-[10px] font-semibold tracking-[0.4em] text-volt">
            STREAK
          </div>
          <div className="font-display text-4xl font-bold uppercase tracking-wider text-white drop-shadow-[0_0_24px_rgba(200,255,62,0.7)] sm:text-5xl">
            {streak.label}
          </div>
        </div>
      )}

      {/* zone warning */}
      {snap?.outside && snap.phase !== "over" && (
        <div className="pointer-events-none absolute left-1/2 top-[15%] z-20 -translate-x-1/2 rounded-md border border-magenta/50 bg-magenta/15 px-4 py-2 text-center backdrop-blur-md">
          <div className="font-display text-[10px] font-bold tracking-[0.28em] text-magenta">
            OUTSIDE THE ZONE
          </div>
          <div className="mt-0.5 font-display text-[9px] tracking-[0.14em] text-white/70">
            TAKE {snap.zoneDamage} DPS · ROTATE TO SAFETY
          </div>
        </div>
      )}

      {/* desktop bottom HUD */}
      {snap && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:p-5",
            isTouch && "hidden",
          )}
        >
          <div className="flex items-end justify-between gap-4">
            {/* health */}
            <div className="w-[240px] rounded-xl border border-white/12 bg-black/55 p-3 backdrop-blur-md sm:w-[300px]">
              <div className="flex items-center gap-2.5">
                <AgentAvatar agent={agent} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[10px] font-bold tracking-[0.14em] text-ink">
                      {agent.name}{" "}
                      <span className="text-muted">· {snap.kills} ELIMS</span>
                    </span>
                    <span className="font-display text-[10px] font-semibold tabular-nums text-ink">
                      {snap.hp}
                      <span className="text-muted">/{snap.maxHp}</span>
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <HudBar
                      value={snap.hp}
                      max={snap.maxHp}
                      color={lowHp ? "#ff5a6a" : "#c8ff3e"}
                      height={9}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Icon name="shield" className="h-3.5 w-3.5 text-ice" />
                <HudBar
                  value={snap.shield}
                  max={snap.maxShield}
                  color="#6ef7e6"
                  height={5}
                />
                <span className="w-8 text-right font-display text-[9px] tabular-nums text-ice">
                  {snap.shield}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="grid h-4 w-4 place-items-center rounded border border-volt/30 text-volt">
                  <Icon name="bolt" className="h-2.5 w-2.5" />
                </span>
                <HudBar
                  value={dashReady * 100}
                  max={100}
                  color={dashReady >= 1 ? "#c8ff3e" : "#6b7a6e"}
                  height={4}
                />
                <span className="w-14 text-right font-display text-[8px] tracking-[0.12em] text-muted">
                  {dashReady >= 1 ? "DASH READY" : "DASH"}
                </span>
              </div>
            </div>

            {/* center ability strip (desktop) */}
            <div className="hidden flex-col items-center gap-1 sm:flex">
              {snap.spree >= 2 && (
                <div className="rounded border border-volt/30 bg-volt/10 px-2 py-1 font-display text-[9px] font-bold tracking-[0.16em] text-volt">
                  {snap.spree} ELIM STREAK
                </div>
              )}
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
                <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-display text-[9px] text-white/70">
                  SPACE
                </kbd>
                <span className="font-display text-[8px] tracking-[0.16em] text-muted">
                  DASH
                </span>
                <span className="mx-1 h-3 w-px bg-white/15" />
                <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-display text-[9px] text-white/70">
                  G / RMB
                </kbd>
                <span className="font-display text-[8px] tracking-[0.16em] text-muted">
                  FRAG
                </span>
                <span className="mx-1 h-3 w-px bg-white/15" />
                <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-display text-[9px] text-white/70">
                  ESC
                </kbd>
                <span className="font-display text-[8px] tracking-[0.16em] text-muted">
                  PAUSE
                </span>
              </div>
            </div>

            {/* weapon */}
            <div className="w-[190px] rounded-xl border border-white/12 bg-black/55 p-3 backdrop-blur-md sm:w-[236px]">
              <div className="flex items-center justify-between">
                <span className="font-display text-[8px] font-semibold tracking-[0.2em] text-muted">
                  {wdef.tier}
                </span>
                <span className="flex items-center gap-1 font-display text-[8px] tracking-[0.14em] text-muted">
                  <Icon name="crosshair" className="h-3 w-3" /> AUTO
                </span>
              </div>
              <div
                className="mt-1.5 flex items-center gap-2"
                style={{ color: snap.weaponColor }}
              >
                <WeaponGlyph id={snap.weapon} className="h-6 w-auto shrink-0" />
                <span className="truncate font-display text-[11px] font-bold tracking-[0.08em] text-ink">
                  {snap.weaponShort}
                </span>
              </div>
              {snap.perfect > 0 && (
                <div className="text-[9px] tracking-widest text-volt">
                  PERFECT CYCLE · {snap.perfect} CHARGES
                </div>
              )}
              <div className="mt-2 flex items-end justify-between">
                <span className="font-display text-[9px] tracking-[0.12em] text-muted">
                  {snap.reloading ? "RELOADING" : "MAG"}
                </span>
                <div className="flex items-baseline gap-1">
                  <span
                    className="font-display text-2xl font-bold leading-none tabular-nums"
                    style={{ color: snap.mag === 0 ? "#ff5a6a" : "#eaf2e8" }}
                  >
                    {snap.mag}
                  </span>
                  <span className="font-display text-[10px] text-muted">
                    /{snap.magSize}
                  </span>
                </div>
              </div>
              <div className="mt-1.5 flex gap-0.5">
                {Array.from({ length: Math.min(snap.magSize, 24) }).map(
                  (_, i) => {
                    const filled =
                      i <
                      Math.round(
                        (snap.mag / snap.magSize) * Math.min(snap.magSize, 24),
                      );
                    return (
                      <span
                        key={i}
                        className="h-2 flex-1 rounded-[1px]"
                        style={{
                          background: filled
                            ? snap.weaponColor
                            : "rgba(255,255,255,0.12)",
                        }}
                      />
                    );
                  },
                )}
              </div>
              {snap.reloading && (
                <button
                  className="nr-cycle-track"
                  onClick={() => engineRef.current?.startReload()}
                  aria-label="Attempt perfect reload"
                >
                  <span>
                    <i style={{ width: `${snap.reloadPct * 100}%` }} />
                    <b className={snap.reloadEligible ? "" : "missed"} />
                    <em style={{ left: `${snap.reloadPct * 100}%` }} />
                  </span>
                  <small>
                    {snap.reloadEligible
                      ? "TAP R IN GREEN · PERFECT CYCLE"
                      : "STANDARD RELOAD"}
                  </small>
                </button>
              )}
              <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                <span className="flex items-center gap-1.5 font-display text-[9px] tracking-[0.14em] text-muted">
                  <span className="text-[#ff6b3d]">
                    <Icon name="bomb" className="h-3.5 w-3.5" />
                  </span>
                  FRAG
                  <kbd className="rounded border border-white/15 bg-white/[0.06] px-1 py-0.5 text-[8px] text-white/60">
                    G
                  </kbd>
                </span>
                <div className="flex gap-1">
                  {Array.from({ length: snap.maxGrenades }).map((_, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-full border"
                      style={{
                        borderColor:
                          i < snap.grenades
                            ? "#ff6b3d"
                            : "rgba(255,255,255,0.2)",
                        background:
                          i < snap.grenades ? "#ff6b3d" : "transparent",
                        boxShadow:
                          i < snap.grenades ? "0 0 8px #ff6b3d" : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* mobile controls */}
      {isTouch && snap && snap.phase === "live" && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 pb-[max(18px,env(safe-area-inset-bottom))]">
            {!paused ? (
              <Joystick onMove={(x, y) => engineRef.current?.setMove(x, y)} />
            ) : (
              <div className="h-[124px] w-[124px]" />
            )}
            <div className="flex items-end gap-3">
              <div className="relative">
                <TouchButton
                  label="FRAG"
                  size={52}
                  disabled={snap.grenades <= 0}
                  onDown={() => engineRef.current?.throwGrenade()}
                  onUp={() => {}}
                  className="border-[#ff6b3d]/50 bg-[#ff6b3d]/15 text-[#ff6b3d]"
                >
                  <Icon name="bomb" className="h-5 w-5" />
                </TouchButton>
                <span className="pointer-events-none absolute -right-1 bottom-9 grid h-4 min-w-4 place-items-center rounded-full bg-[#ff6b3d] px-1 font-display text-[9px] font-bold text-black">
                  {snap.grenades}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <TouchButton
                  label="DASH"
                  size={56}
                  disabled={dashReady < 1}
                  onDown={() => engineRef.current?.dash()}
                  onUp={() => {}}
                  className={cn(
                    "border-volt/40 bg-volt/15 text-volt",
                    dashReady < 1 && "border-white/15 bg-black/40",
                  )}
                >
                  <div className="relative grid place-items-center">
                    <svg
                      viewBox="0 0 36 36"
                      className="absolute h-12 w-12 -rotate-90"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        fill="none"
                        stroke="rgba(255,255,255,0.15)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray={`${dashReady * 100.5} 100.5`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <Icon name="bolt" className="h-5 w-5" />
                  </div>
                </TouchButton>
              </div>
              <TouchButton
                label="FIRE"
                size={78}
                onDown={() => engineRef.current?.setFiring(true)}
                onUp={() => engineRef.current?.setFiring(false)}
                className="border-volt bg-volt/90 text-black shadow-[0_0_36px_rgba(200,255,62,0.45)]"
              >
                <Icon name="crosshair" className="h-8 w-8" strokeWidth={2.2} />
              </TouchButton>
            </div>
          </div>
          {/* compact vitals above mobile controls */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[158px] z-10 flex flex-col items-center justify-center gap-2 px-4">
            <button
              className="pointer-events-auto rounded border border-white/25 bg-black/70 px-3 py-1.5 font-display text-[10px] tracking-wider text-white"
              onClick={() => engineRef.current?.startReload()}
            >
              {snap.reloading
                ? `CYCLE ${Math.round(snap.reloadPct * 100)}% · TAP 50–74%`
                : "RELOAD"}
            </button>
            <div className="flex w-full max-w-[420px] items-center gap-2 rounded-lg border border-white/12 bg-black/55 px-2.5 py-2 backdrop-blur-md">
              <Icon name="heart" className="h-3.5 w-3.5 text-volt" />
              <HudBar
                value={snap.hp}
                max={snap.maxHp}
                color={lowHp ? "#ff5a6a" : "#c8ff3e"}
                height={6}
              />
              <span className="w-6 text-right font-display text-[9px] tabular-nums text-ink">
                {snap.hp}
              </span>
              <Icon name="shield" className="h-3.5 w-3.5 text-ice" />
              <HudBar
                value={snap.shield}
                max={snap.maxShield}
                color="#6ef7e6"
                height={6}
              />
              <span className="w-6 text-right font-display text-[9px] tabular-nums text-ice">
                {snap.shield}
              </span>
              <span className="ml-1 border-l border-white/15 pl-2 font-display text-[9px] tabular-nums text-white/70">
                {snap.mag}/{snap.magSize}
              </span>
            </div>
          </div>
        </>
      )}

      {/* drop-in intro */}
      {(!snap || snap.phase === "drop") && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-[#050a08]/70 backdrop-blur-[3px]">
          <div className="flex flex-col items-center px-6 text-center">
            <div className="font-display text-[10px] font-semibold tracking-[0.4em] text-volt">
              OPERATION WILD FRONTIER
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="h-px w-10 bg-volt/40" />
              <div className="font-display text-[clamp(38px,8vw,72px)] font-bold uppercase leading-none tracking-tight text-ink">
                {practice ? "TRAINING" : "DROP"}
                <span className="text-volt">{practice ? " BAY" : " IN"}</span>
              </div>
              <span className="h-px w-10 bg-volt/40" />
            </div>
            <p className="mt-3 max-w-sm text-[12px] leading-relaxed text-muted">
              {practice
                ? "Choose a weapon with 1–5. Aim at the holograms and hold fire. Tap R in the green reload window for a perfect cycle."
                : playlist === "squad"
                  ? "Fireteam Echo inbound. Draft your first mutation, capture Flux relays, and outlast seven rival squads."
                  : `${arena.location} · 24 operatives inbound. ${playlist === "blitz" ? "Accelerated storm. Viper SMG equipped." : "Collect your loadout, hold the zone, and be the last one standing."}`}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <AgentAvatar agent={agent} size={44} />
              <div className="text-left">
                <div
                  className="font-display text-[14px] font-bold tracking-[0.14em]"
                  style={{ color: agent.color }}
                >
                  {agent.name}
                </div>
                <div className="font-display text-[9px] tracking-[0.14em] text-muted">
                  {agent.perk}
                </div>
              </div>
            </div>
            <div className="mt-7 flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-8 rounded-full bg-volt/20"
                  style={{ animation: `nr-blink 1s ${i * 0.2}s infinite` }}
                />
              ))}
            </div>
            <div className="mt-3 font-display text-[9px] tracking-[0.3em] text-muted">
              {isTouch
                ? "JOYSTICK · FIRE · DASH · FRAG"
                : "WASD · MOUSE · SPACE · G"}
            </div>
          </div>
        </div>
      )}

      {/* match ending flash */}
      {snap?.phase === "over" && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-black/60 backdrop-blur-sm anim-fade">
          <div className="text-center">
            <div className="font-display text-[10px] font-semibold tracking-[0.4em] text-muted">
              MATCH COMPLETE
            </div>
            <div className="mt-2 font-display text-[clamp(50px,12vw,120px)] font-bold leading-none text-ink anim-pop">
              #{snap.alive}
            </div>
            <div className="font-display text-[12px] tracking-[0.3em] text-muted">
              {snap.expedition ? "OF 8 SQUADS" : "OF 24"}
            </div>
          </div>
        </div>
      )}

      {/* pause menu */}
      {paused && snap?.phase !== "over" && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-black/70 p-4 backdrop-blur-md anim-fade">
          <div className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/12 bg-panel anim-rise">
            <div className="border-b border-white/10 p-5">
              <div className="flex items-center gap-2 font-display text-[9px] font-semibold tracking-[0.3em] text-volt">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-volt" />{" "}
                MATCH PAUSED
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide text-ink">
                Catch your breath
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                The storm is patient. Your rivals are not.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-px bg-white/[0.06]">
              {[
                { label: "ALIVE", value: snap?.alive ?? 24, color: "#eaf2e8" },
                { label: "ELIMS", value: snap?.kills ?? 0, color: "#c8ff3e" },
                {
                  label: "TIME",
                  value: fmtTime(snap?.time ?? 0),
                  color: "#6ef7e6",
                },
              ].map((s) => (
                <div key={s.label} className="bg-panel px-3 py-3 text-center">
                  <div className="font-display text-[8px] tracking-[0.18em] text-muted">
                    {s.label}
                  </div>
                  <div
                    className="mt-1 font-display text-lg font-bold"
                    style={{ color: s.color }}
                  >
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 p-4">
              <button
                onClick={() => setPaused(false)}
                className="flex w-full items-center justify-between rounded-lg bg-volt px-4 py-3 font-display text-[12px] font-bold uppercase tracking-[0.14em] text-black transition hover:bg-[#d8ff72] active:scale-[0.99]"
              >
                <span className="flex items-center gap-2">
                  <Icon name="play" className="h-4 w-4" /> RESUME DROP
                </span>
                <kbd className="rounded bg-black/20 px-1.5 py-0.5 text-[9px]">
                  ESC
                </kbd>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setPaused(false);
                    onRestart();
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2.5 font-display text-[10px] font-semibold tracking-[0.14em] text-ink transition hover:border-white/30"
                >
                  <Icon name="refresh" className="h-3.5 w-3.5" /> REDROP
                </button>
                <button
                  onClick={onExit}
                  className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 font-display text-[10px] font-semibold tracking-[0.14em] text-muted transition hover:border-magenta/40 hover:text-magenta"
                >
                  <Icon name="close" className="h-3.5 w-3.5" /> QUIT MATCH
                </button>
              </div>
              <button
                onClick={onToggleSound}
                className="flex w-full items-center justify-between rounded-lg border border-white/10 px-3 py-2 font-display text-[10px] tracking-[0.14em] text-muted transition hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <Icon
                    name={sound ? "sound" : "mute"}
                    className="h-3.5 w-3.5"
                  />{" "}
                  AUDIO
                </span>
                <span>{sound ? "ON" : "OFF"}</span>
              </button>
              <button
                onClick={onToggleFx}
                className="flex w-full items-center justify-between rounded-lg border border-white/10 px-3 py-2 font-display text-[10px] tracking-[0.14em] text-muted transition hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <Icon name="spark" className="h-3.5 w-3.5" /> SHADERS · BLOOM
                  · SHOCKWAVES
                </span>
                <span className={fx ? "text-volt" : ""}>
                  {fx ? "ON" : "OFF"}
                </span>
              </button>
              <div className="flex items-center justify-center gap-3 pt-1 font-display text-[8px] tracking-[0.16em] text-muted/60">
                <span>WASD MOVE</span>
                <span>·</span>
                <span>MOUSE AIM</span>
                <span>·</span>
                <span>SPACE DASH</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* paused joystick reset handled by effect; mobile hint */}
      {isTouch && !paused && snap?.phase === "live" && (
        <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2 font-display text-[8px] tracking-[0.2em] text-white/25">
          AUTO-AIM ENGAGED
        </div>
      )}
    </div>
  );
}
