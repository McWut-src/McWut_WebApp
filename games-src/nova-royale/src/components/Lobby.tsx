import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AGENTS,
  MISSIONS,
  WEAPONS,
  type ScoreRow,
  type WeaponId,
} from "../game/data";
import { levelInfo, rankName, type Profile } from "../game/profile";
import {
  MOD_IDS,
  MODS,
  WEAPON_FEEL,
  WEAPON_IDS,
  type ModId,
  type Playlist,
} from "../game/operations";
import { Icon, type IconName, agentById } from "./ui";
import ArmoryArt from "./ArmoryArt";
import ExpeditionHub, { Helix } from "./ExpeditionHub";
import type { AgentId, DistrictId, Threat } from "../game/expedition";
import { loadMaterials } from "../game/scene-props";
import "./lobby.css";

type Tab = "Play" | "Operatives" | "Armory" | "Career";
interface LobbyProps {
  onThreat: (t: Threat) => void;
  sector: DistrictId;
  onSector: (id: DistrictId) => void;
  onWingmen: (list: [AgentId, AgentId]) => void;
  profile: Profile;
  playlist: Playlist;
  onPlaylist: (mode: Playlist) => void;
  onStart: () => void;
  onTestWeapon: (id: WeaponId) => void;
  onMod: (id: ModId) => void;
  onSelectAgent: (id: string) => void;
  onClaim: (id: string) => void;
  onToggleSound: () => void;
  onToggleFx: () => void;
  onOpenHow: () => void;
  playerName?: string;
  ladderRows?: ScoreRow[];
}
export function NovaMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 49 40" className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d="M1 36 13 4h10L11 36zM16 4h10l8 22-6 13zM30 36 42 4h7L37 36z" />
      </g>
    </svg>
  );
}
function TinyArrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      {diagonal ? (
        <path d="M5 15 15 5M5 5h10v10" />
      ) : (
        <path d="M3 10h13m-5-5 5 5-5 5" />
      )}
    </svg>
  );
}
function Credits() {
  return (
    <svg
      width="18"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="m12 2 9 5v10l-9 5-9-5V7z" />
      <path d="m16 8-4-2-5 3v6l5 3 4-2m-4-9v10" />
    </svg>
  );
}
function Cog() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3.4-1.3 2 .2 3 1.2 2-2 3.5-2.7-.2-2 1.1L14 22h-4l-.8-2.4-2-1-2.4.2-2-3.5 1.2-2v-2.6L2.8 8.5 5 5l2.1.2z" />
      <circle cx="12" cy="12" r="3.4" />
    </svg>
  );
}
function Section({
  title,
  side,
  kicker,
}: {
  title: string;
  side?: ReactNode;
  kicker?: string;
}) {
  return (
    <div className="nr-section-head">
      <div className="nr-heading">
        <i className="nr-slashes" />
        <h2>{title}</h2>
        {kicker && <span className="nr-section-num">{kicker}</span>}
      </div>
      {side}
    </div>
  );
}
function ContractRows({
  profile,
  onClaim,
  all = false,
}: {
  profile: Profile;
  onClaim: (id: string) => void;
  all?: boolean;
}) {
  return (
    <div className="nr-contract-list">
      {MISSIONS.slice(0, all ? 6 : 2).map((mission, i) => {
        const value = Math.min(profile[mission.metric], mission.goal),
          done = value >= mission.goal,
          claimed = profile.claimed.includes(mission.id);
        return (
          <div className="nr-contract" key={mission.id}>
            <span className="nr-contract-icon">
              <Icon
                name={
                  (
                    [
                      "crosshair",
                      "skull",
                      "crown",
                      "flame",
                      "bomb",
                      "bolt",
                    ] as IconName[]
                  )[i]
                }
              />
            </span>
            <div className="nr-contract-main">
              <strong>{mission.title}</strong>
              <small>{mission.detail}</small>
              <span className="nr-progress">
                <i style={{ width: `${(value / mission.goal) * 100}%` }} />
              </span>
            </div>
            <div className="nr-contract-end">
              <span className="nr-reward">
                <Credits /> +{mission.reward}
              </span>
              {done ? (
                <button disabled={claimed} onClick={() => onClaim(mission.id)}>
                  {claimed ? "CLAIMED" : "CLAIM REWARD"}
                </button>
              ) : (
                <span>
                  {value} / {mission.goal}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function Settings({
  profile,
  onClose,
  onAudio,
  onFx,
}: {
  profile: Profile;
  onClose: () => void;
  onAudio: () => void;
  onFx: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={box}
      className="nr-settings"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === box.current) onClose();
      }}
    >
      <div className="nr-dialog-inner">
        <div className="nr-modal-title">
          <div>
            <span className="nr-label">SYSTEM CONFIGURATION</span>
            <h2>SETTINGS</h2>
          </div>
          <button
            aria-label="Close settings"
            className="nr-icon-button"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        {[
          {
            title: "Combat audio",
            desc: "Weapon signatures, impacts, and interface sounds.",
            checked: profile.sound,
            fn: onAudio,
          },
          {
            title: "Cinematic effects",
            desc: "Bloom, shockwaves, camera kick, and atmospheric light.",
            checked: profile.fx,
            fn: onFx,
          },
        ].map((s) => (
          <button
            key={s.title}
            className="nr-setting"
            role="switch"
            aria-checked={s.checked}
            onClick={s.fn}
          >
            <div>
              <b>{s.title}</b>
              <span>{s.desc}</span>
            </div>
            <i className={`nr-switch ${s.checked ? "on" : ""}`} />
          </button>
        ))}
        <p className="nr-help">
          Settings and career progress are saved on this device.
        </p>
        <button className="nr-primary full" onClick={onClose}>
          BACK TO LOBBY <TinyArrow />
        </button>
      </div>
    </dialog>
  );
}
export default function Lobby(props: LobbyProps) {
  const {
    profile,
    playlist,
    onPlaylist,
    onStart,
    onSelectAgent,
    onClaim,
    onToggleSound,
    onToggleFx,
    onOpenHow,
    onMod,
    onTestWeapon,
    playerName,
    ladderRows = [],
  } = props;
  const [tab, setTab] = useState<Tab>("Play");
  useEffect(() => {
    const t = window.setTimeout(() => {
      void loadMaterials();
    }, 600);
    return () => window.clearTimeout(t);
  }, []);
  const [inspected, setInspected] = useState(profile.agent);
  const [weapon, setWeapon] = useState<WeaponId>("smg");
  const [settings, setSettings] = useState(false);
  const [briefing, setBriefing] = useState(false);
  const [careerPage, setCareerPage] = useState<"overview" | "records">(
    "overview",
  );
  const op = agentById(profile.agent),
    preview = agentById(inspected),
    level = levelInfo(profile.xp);
  const go = (next: Tab) => {
    setTab(next);
    setSettings(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const shownOperative = (playerName && playerName.trim()) ? playerName.trim().toUpperCase() : "OPERATIVE";
  // Enter deploys only from the lobby, never from another tab or open dialog.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.key !== "Enter" ||
        tab !== "Play" ||
        settings ||
        document.querySelector('[role="dialog"], dialog[open]')
      )
        return;
      if ((e.target as HTMLElement)?.closest("button,input,select,textarea,a"))
        return;
      e.preventDefault();
      onStart();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onStart, settings, tab]);
  return (
    <div className="nr-shell ex-shell">
      <header className="nr-top">
        <div className="nr-navbar">
          <button
            className="nr-brand"
            aria-label="Nova Royale lobby"
            onClick={() => go("Play")}
          >
            <NovaMark />
            <span>
              NOVA <em>ROYALE</em>
            </span>
          </button>
          <span className="ex-season-header">MCWUT</span>
          <div className="nr-nav-separator" />
          <nav aria-label="Main navigation" className="nr-tabs">
            {(["Play", "Operatives", "Armory", "Career"] as Tab[]).map(
              (t, i) => (
                <button
                  key={t}
                  onClick={() => go(t)}
                  className={tab === t ? "active" : ""}
                  aria-current={tab === t ? "page" : undefined}
                >
                  <Icon
                    name={
                      (["play", "users", "crosshair", "trophy"] as IconName[])[
                        i
                      ]
                    }
                  />
                  {t}
                </button>
              ),
            )}
          </nav>
          <div className="nr-account">
            <span className="nr-credits" title="Arena credits">
              <Credits />
              {profile.credits.toLocaleString()}
            </span>
            <span className="nr-vrule" />
            <button
              className="nr-identity"
              onClick={() => go("Career")}
              aria-label="View your career"
            >
              <img src={`./images/${op.id}-avatar.webp`} alt="" />
              <span>
                <b>{shownOperative}</b>
                <small>LEVEL {String(level.level).padStart(2, "0")}</small>
              </span>
            </button>
            <button
              className="nr-icon-button nr-settings-btn"
              aria-label="Open settings"
              onClick={() => setSettings(true)}
            >
              <Cog />
            </button>
          </div>
        </div>
      </header>
      <main className="nr-main">
        <div className="nr-command-strip">
          <div>
            <Icon name="grid" className="h-3 w-3 text-volt" />
            <span>COMMAND CENTER</span>
            <i>/</i>
            <strong>
              {tab === "Play" ? "DEPLOYMENT LOBBY" : tab.toUpperCase()}
            </strong>
          </div>
          <div className="nr-status">
            <i /> LOCAL ARENA{" "}
            <span className="nr-signal">
              <b />
              <b />
              <b />
              <b />
            </span>
          </div>
        </div>
        {tab === "Play" && (
          <div className="nr-view">
            <ExpeditionHub
              onThreat={props.onThreat}
              profile={profile}
              playlist={playlist}
              onPlaylist={onPlaylist}
              onStart={onStart}
              onManual={onOpenHow}
              onPersonnel={() => {
                setInspected(profile.agent);
                go("Operatives");
              }}
              onWingmen={props.onWingmen}
              sector={props.sector}
              onSector={props.onSector}
              briefing={briefing}
              onBriefing={setBriefing}
            />
            <div className="nr-lower-grid">
              <section className="nr-info-panel">
                <Section
                  title="Field contracts"
                  side={
                    <button
                      className="nr-text-button"
                      onClick={() => {
                        setCareerPage("overview");
                        go("Career");
                      }}
                    >
                      View all <TinyArrow />
                    </button>
                  }
                />
                <ContractRows onClaim={onClaim} profile={profile} />
              </section>
              <section className="nr-info-panel">
                <Section
                  title="Career snapshot"
                  side={<span className="nr-season-small">SOLO</span>}
                />
                <div className="nr-stats">
                  {[
                    [profile.matches, "DROPS", "flame"],
                    [profile.wins, "VICTORIES", "trophy"],
                    [profile.kills, "ELIMINATIONS", "crosshair"],
                  ].map(([n, s, icon]) => (
                    <div key={s}>
                      <Icon name={icon as IconName} />
                      <b>{String(n).padStart(2, "0")}</b>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
                <div className="nr-level-foot">
                  <span>LVL {String(level.level).padStart(2, "0")}</span>
                  <span className="nr-progress">
                    <i style={{ width: `${level.pct}%` }} />
                  </span>
                  <span>
                    {level.into} / {level.need} XP
                  </span>
                </div>
              </section>
            </div>
          </div>
        )}
        {tab === "Operatives" && (
          <section className="nr-view nr-subview">
            <span className="nr-label">PERSONNEL DATABASE / 04</span>
            <h1 className="nr-page-title">OPERATIVE ROSTER</h1>
            <p className="nr-page-sub">
              Choose your edge. Each operative brings a different way to
              survive.
            </p>
            <div className="nr-operator-collection">
              {AGENTS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setInspected(a.id)}
                  className={`nr-personnel-card ${inspected === a.id ? "inspected" : ""}`}
                >
                  <img src={a.image} alt={a.name} />
                  <span className="nr-dossier">
                    DOSSIER / 0{AGENTS.indexOf(a) + 1}
                  </span>
                  <div>
                    <small>{a.title}</small>
                    <h3>{a.name}</h3>
                    <span>
                      {a.id === op.id ? (
                        <>
                          <Icon name="check" /> EQUIPPED
                        </>
                      ) : level.level < a.unlockLevel ? (
                        <>
                          <Icon name="lock" /> LEVEL {a.unlockLevel}
                        </>
                      ) : (
                        "AVAILABLE"
                      )}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <div className="nr-inspect-details">
              <div>
                <span className="nr-label">
                  {preview.name} / PASSIVE ABILITY
                </span>
                <h2>{preview.perk}</h2>
                <p>{preview.perkDetail}</p>
              </div>
              <div className="nr-inspect-bars">
                {Object.entries(preview.stats).map(([label, val]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <i className="nr-progress">
                      <i
                        style={{ width: `${val}%`, background: preview.color }}
                      />
                    </i>
                    <b>{val}</b>
                  </div>
                ))}
              </div>
              <button
                className="nr-primary"
                disabled={
                  level.level < preview.unlockLevel ||
                  profile.agent === preview.id
                }
                onClick={() => onSelectAgent(preview.id)}
              >
                <Icon
                  name={level.level < preview.unlockLevel ? "lock" : "check"}
                />
                {level.level < preview.unlockLevel
                  ? `LEVEL ${preview.unlockLevel} REQUIRED`
                  : profile.agent === preview.id
                    ? "EQUIPPED"
                    : "EQUIP OPERATIVE"}
              </button>
            </div>
          </section>
        )}
        {tab === "Armory" && (
          <section className="nr-view nr-subview">
            <span className="nr-label">EQUIPMENT DATABASE / 05</span>
            <h1 className="nr-page-title">THE ARMORY</h1>
            <p className="nr-page-sub">
              Inspect your arsenal, tune the handling, and take it to the range.
            </p>
            <div className="nr-armory-grid">
              <div className="nr-weapon-list">
                {WEAPON_IDS.map((id, i) => (
                  <button
                    key={id}
                    onClick={() => setWeapon(id)}
                    className={weapon === id ? "active" : ""}
                  >
                    <span>0{i + 1}</span>
                    <div>
                      <small>{WEAPON_FEEL[id].kind}</small>
                      <b>{WEAPONS[id].name}</b>
                    </div>
                    <TinyArrow />
                  </button>
                ))}
              </div>
              <div className="nr-weapon-show">
                <div className="nr-weapon-stamp">
                  <span>WEAPON INSPECTION</span>
                  <b style={{ color: WEAPONS[weapon].color }}>
                    {WEAPONS[weapon].tier}
                  </b>
                </div>
                <div className="nr-blueprint">
                  <i className="bp-a" />
                  <i className="bp-b" />
                  <ArmoryArt weapon={weapon} />
                  <span>FIG. {WEAPON_FEEL[weapon].code}</span>
                </div>
                <div className="nr-weapon-caption">
                  <div>
                    <small>{WEAPON_FEEL[weapon].kind}</small>
                    <h2>{WEAPONS[weapon].name}</h2>
                  </div>
                  <button
                    className="nr-primary"
                    onClick={() => onTestWeapon(weapon)}
                  >
                    <Icon name="crosshair" /> TEST IN RANGE
                  </button>
                </div>
                <div className="nr-weapon-stats">
                  {[
                    [
                      WEAPONS[weapon].damage * WEAPONS[weapon].pellets,
                      "DAMAGE",
                    ],
                    [WEAPONS[weapon].mag, "MAGAZINE"],
                    [
                      `${(WEAPONS[weapon].reload / 1000).toFixed(2)}s`,
                      "RELOAD",
                    ],
                    [
                      `${Math.round(60000 / WEAPONS[weapon].rate)}`,
                      "ROUNDS / MIN",
                    ],
                  ].map(([v, k]) => (
                    <div key={k}>
                      <b>{v}</b>
                      <small>{k}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <Section
              title="Field modifications"
              side={
                <span className="nr-section-note">
                  ONE ACTIVE MOD / ALL WEAPONS
                </span>
              }
            />
            <div className="nr-mod-grid">
              {MOD_IDS.map((id, i) => {
                const mod = MODS[id],
                  equipped = profile.mod === id,
                  owned = profile.ownedMods.includes(id);
                return (
                  <div
                    className={`nr-mod-card ${equipped ? "active" : ""}`}
                    key={id}
                  >
                    <span className="nr-label">MOD // 0{i + 1}</span>
                    <h3>{mod.name}</h3>
                    <p>{mod.detail}</p>
                    <button
                      disabled={
                        equipped || (!owned && profile.credits < mod.cost)
                      }
                      onClick={() => onMod(id)}
                    >
                      {equipped ? (
                        <>
                          <Icon name="check" /> EQUIPPED
                        </>
                      ) : owned ? (
                        "EQUIP MOD"
                      ) : (
                        <>
                          UNLOCK <Credits />
                          {mod.cost}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
        {tab === "Career" && (
          <section className="nr-view nr-subview">
            <span className="nr-label">OPERATIVE_01 / PERSONAL RECORD</span>
            <h1 className="nr-page-title">SERVICE RECORD</h1>
            <div className="nr-career-overview">
              <div className="nr-rank">
                <Icon name="shield" />
                <div>
                  <small>LEVEL {level.level}</small>
                  <h2>{rankName(level.level)}</h2>
                </div>
              </div>
              <div className="nr-rank-progress">
                <div>
                  <span>CAREER PROGRESSION</span>
                  <b>
                    {level.into} / {level.need} XP
                  </b>
                </div>
                <span className="nr-progress">
                  <i style={{ width: `${level.pct}%` }} />
                </span>
                <small>
                  {level.need - level.into} XP to level {level.level + 1}
                </small>
              </div>
              <div className="nr-career-credits">
                <Credits />
                {profile.credits.toLocaleString()}
                <span>CREDITS</span>
              </div>
            </div>
            <div className="nr-record-tiles">
              {[
                [profile.matches, "MATCHES"],
                [profile.wins, "VICTORIES"],
                [profile.kills, "ELIMINATIONS"],
                [
                  profile.matches ? `#${profile.bestPlacement}` : "—",
                  "BEST PLACEMENT",
                ],
                [profile.bestKills, "BEST ELIMS"],
              ].map(([v, k]) => (
                <div key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
            <div className="ex-career-log">
              <Helix />
              <div>
                <span className="ex-eyebrow">EXPEDITION RECORD</span>
                <strong>
                  {profile.expeditions} squad runs · {profile.discovered.length}
                  /12 mutations · {profile.apexRuns} apex evolutions
                </strong>
                {profile.lastExpedition && (
                  <small>
                    LAST RUN #{profile.lastExpedition.seed} /{" "}
                    {profile.lastExpedition.squadKills} squad eliminations /{" "}
                    {profile.lastExpedition.build.length} mutations
                  </small>
                )}
              </div>
            </div>
            <div className="nr-career-tabs">
              <button
                className={careerPage === "overview" ? "active" : ""}
                onClick={() => setCareerPage("overview")}
              >
                FIELD CONTRACTS
              </button>
              <button
                className={careerPage === "records" ? "active" : ""}
                onClick={() => setCareerPage("records")}
              >
                GLOBAL LADDER
              </button>
            </div>
            {careerPage === "overview" ? (
              <div className="nr-career-contracts">
                <ContractRows onClaim={onClaim} profile={profile} all />
              </div>
            ) : (
              <div className="nr-ladder">
                <p>
                  McWut global arcade standings · Ranked from Squad, Solo, and Blitz runs.
                </p>
                <div className="nr-ladder-row nr-label">
                  <span>RANK</span>
                  <span>PLAYER</span>
                  <span>STREAK</span>
                  <span>SCORE</span>
                </div>
                {ladderRows.length === 0 ? (
                  <p>
                    No ranked scores recorded yet — finish a Squad, Solo, or Blitz match to claim #1.
                  </p>
                ) : (
                  ladderRows.map((r) => (
                    <div
                      className={`nr-ladder-row ${r.isMe ? "you" : ""}`}
                      key={`${r.rank}-${r.name}`}
                    >
                      <span>{String(r.rank).padStart(2, "0")}</span>
                      <b>{r.name}</b>
                      <span>{r.bestCombo > 0 ? `×${r.bestCombo}` : "—"}</span>
                      <b>{r.score.toLocaleString()}</b>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        )}
        <footer className="nr-footer">
          <span>
            <NovaMark /> NOVA ROYALE <i>/</i> WILD FRONTIER / BUILD 2.0
          </span>
          <span>
            LOCAL SESSION <i>·</i> PROGRESS AUTOSAVED <b />
          </span>
        </footer>
      </main>
      {settings && (
        <Settings
          profile={profile}
          onClose={() => setSettings(false)}
          onAudio={onToggleSound}
          onFx={onToggleFx}
        />
      )}
    </div>
  );
}
