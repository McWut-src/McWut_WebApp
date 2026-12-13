import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AGENTS, type AgentDef } from "../game/data";
import {
  THREATS,
  type Threat,
  BRANCHES,
  GENES,
  MUTATIONS,
  APEX,
  SPECIALISTS,
  districtById,
  wingmates,
  type AgentId,
  type Branch,
  type DistrictId,
} from "../game/expedition";
import { MODES, type Playlist } from "../game/operations";
import type { Profile } from "../game/profile";
import { Icon, agentById } from "./ui";
import ExpeditionAtlas, { AtlasGraphic } from "./ExpeditionAtlas";
import "./expedition.css";

export function Helix({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 2c6 0 14 2 14 8s-8 12-14 12M19 2C13 2 5 4 5 10s8 12 14 12M7 6h10M8 15h8M9 18h6M7 9h10" />
    </svg>
  );
}
function Flag({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 32"
      className={className}
      width="29"
      height="27"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m3 24 8-16 6 12-3 6-3-7-3 6zM13 7l3-5 12 24h-6zM24 9l3-5 9 19-6 2z"
        fill="currentColor"
      />
    </svg>
  );
}
export function Rune({
  family = "synapse",
  large = false,
}: {
  family?: Branch;
  large?: boolean;
}) {
  const col = BRANCHES[family].color;
  return (
    <svg
      className={large ? "ex-rune big" : "ex-rune"}
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{ color: col }}
    >
      <g fill="none" stroke="currentColor">
        <path opacity=".2" d="m40 3 32 18v37L40 77 8 58V21z" />
        <path
          opacity=".3"
          strokeDasharray="3 5"
          d="m40 9 27 15v31L40 70 13 55V24z"
        />
      </g>
      {family === "assault" ? (
        <g fill={col}>
          <path d="m37 16-17 28 15-4-7 23 32-37-18 7 8-17z" />
          <path d="m17 50 6-2-4 9-7 2zm40-31 8-2-4 7-7 2z" opacity=".5" />
        </g>
      ) : family === "guardian" ? (
        <g fill="none" stroke={col} strokeWidth="3">
          <path d="m40 17 18 8-2 20-16 18-16-18-2-20z" />
          <path d="m40 25 10 4-1 13-9 11-9-11-1-13z" fill={col} opacity=".6" />
          <path d="M40 28v20" />
        </g>
      ) : (
        <g fill={col}>
          <path d="m40 14 15 25-15 7-15-7z" opacity=".95" />
          <path d="m25 44 15 7 15-7-15 22z" opacity=".65" />
          <path d="m19 27 4 8-6 10-5-2zm42 0 7 16-5 2-6-10z" opacity=".6" />
          <path d="m40 14 0 32-15-7z" fill="#fff" opacity=".22" />
        </g>
      )}
    </svg>
  );
}
export function ExDialog({
  title,
  eyebrow,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    const ov = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = ov;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={"ex-dialog " + (wide ? "wide" : "")}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="ex-dialog-head">
        <div>
          <span className="ex-eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
        </div>
        <button
          className="nr-icon-button"
          aria-label={`Close ${title.toLowerCase()}`}
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Title({
  title,
  num,
  action,
}: {
  title: string;
  num?: string;
  action?: ReactNode;
}) {
  return (
    <div className="ex-section-head">
      <div>
        <i />
        <h2>{title}</h2>
        {num && <span> / {num}</span>}
      </div>
      {action}
    </div>
  );
}
export function MutationArchive({
  profile,
  onClose,
}: {
  profile: Profile;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<Branch | "all">("all");
  return (
    <ExDialog
      wide
      title="Mutation archive"
      eyebrow="RESEARCH DATABASE / RUN DISCOVERIES"
      onClose={onClose}
    >
      <div className="ex-archive-intro">
        <p>
          Draft mutations to evolve your whole squad. Two picks from one family
          activate its resonance bonus.
        </p>
        <b>
          {profile.discovered.length}
          <small> / 12 DISCOVERED</small>
        </b>
      </div>
      <div className="ex-filters">
        {(["all", "assault", "guardian", "synapse"] as const).map((f) => (
          <button
            className={filter === f ? "active" : ""}
            key={f}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All mutations" : BRANCHES[f].name}
          </button>
        ))}
      </div>
      <div className="ex-archive-grid">
        {GENES.filter(
          (id) => filter === "all" || MUTATIONS[id].family === filter,
        ).map((id) => {
          const m = MUTATIONS[id],
            f = BRANCHES[m.family];
          return (
            <div
              className="ex-archive-card"
              style={{ "--gene": f.color } as CSSProperties}
              key={id}
            >
              <div>
                <Rune family={m.family} />
                <span>
                  {APEX.includes(id) ? "APEX EVOLUTION" : f.name.toUpperCase()}
                </span>
                <small>{m.code}</small>
              </div>
              <h3>{m.name}</h3>
              <p>{m.effect}</p>
              <footer>
                <span>{m.stat}</span>
                {profile.discovered.includes(id) ? (
                  <Icon name="check" />
                ) : (
                  <b>UNDISCOVERED</b>
                )}
              </footer>
            </div>
          );
        })}
      </div>
      <p className="ex-dialog-hint">
        Builds reset on each drop. Discovered mutations stay in your archive
        after the run. Discover 4 traits for a second redraw, and 8 for a third.
      </p>
    </ExDialog>
  );
}
function SquadConfig({
  op,
  profile,
  onSave,
  onClose,
  onLeader,
}: {
  op: AgentDef;
  profile: Profile;
  onSave: (list: [AgentId, AgentId]) => void;
  onClose: () => void;
  onLeader: () => void;
}) {
  const [team, setTeam] = useState<[AgentId, AgentId]>(() =>
    wingmates(op.id, profile.wingmen),
  );
  const [slot, setSlot] = useState(0);
  return (
    <ExDialog
      title="Configure fireteam"
      eyebrow="ECHO SQUAD / PERSONNEL"
      onClose={onClose}
    >
      <p className="ex-explainer">
        Pick two AI specialists to accompany your leader. Wingmates are
        available independently of leader unlocks.
      </p>
      <div className="ex-squad-slots">
        <button onClick={onLeader}>
          <img src={`./images/${op.id}-avatar.webp`} alt="" />
          <small>LEADER · YOU</small>
          <b>{op.name}</b>
        </button>
        {team.map((id, i) => (
          <button
            key={i}
            className={slot === i ? "active" : ""}
            onClick={() => setSlot(i)}
          >
            <img src={`./images/${id}-avatar.webp`} alt="" />
            <small>WINGMATE 0{i + 1}</small>
            <b>{id}</b>
          </button>
        ))}
      </div>
      <div className="ex-candidates">
        {AGENTS.filter((a) => a.id !== op.id).map((a) => (
          <button
            className={team[slot] === a.id ? "active" : ""}
            key={a.id}
            onClick={() => {
              const arr: [AgentId, AgentId] = [...team];
              const other = slot ? 0 : 1;
              if (arr[other] === a.id) arr[other] = arr[slot];
              arr[slot] = a.id;
              setTeam(arr);
            }}
          >
            <img src={`./images/${a.id}-avatar.webp`} alt="" />
            <div>
              <b>
                {a.name} <em>{SPECIALISTS[a.id].role}</em>
              </b>
              <span>{SPECIALISTS[a.id].detail}</span>
            </div>
            <Icon name={team[slot] === a.id ? "check" : "plus"} />
          </button>
        ))}
      </div>
      <button className="nr-primary ex-save" onClick={() => onSave(team)}>
        <Icon name="check" /> CONFIRM FIRETEAM
      </button>
    </ExDialog>
  );
}
export default function ExpeditionHub({
  onThreat,
  profile,
  playlist,
  onPlaylist,
  onStart,
  onManual,
  onPersonnel,
  onWingmen,
  sector,
  onSector,
  briefing,
  onBriefing,
}: {
  onThreat: (t: Threat) => void;
  profile: Profile;
  playlist: Playlist;
  onPlaylist: (v: Playlist) => void;
  onStart: () => void;
  onManual: () => void;
  onPersonnel: () => void;
  onWingmen: (v: [AgentId, AgentId]) => void;
  sector: DistrictId;
  onSector: (v: DistrictId) => void;
  briefing: boolean;
  onBriefing: (v: boolean) => void;
}) {
  const [panel, setPanel] = useState<"team" | "archive" | "atlas" | null>(null);
  const m = MODES[playlist],
    isSquad = playlist === "squad",
    op = agentById(profile.agent),
    roster = [op.id, ...wingmates(op.id, profile.wingmen)];
  const launch = () => {
    setPanel(null);
    onStart();
  };
  const close = () => setPanel(null);
  return (
    <>
      <section
        className={"ex-hero ex-hero-" + playlist}
        aria-label="Featured operation"
      >
        <img
          key={playlist}
          className="ex-hero-img"
          fetchPriority="high"
          src={
            isSquad
              ? "./images/frontier-squad.webp"
              : playlist === "survival"
                ? "./images/nightfall-hero.webp"
                : m.image
          }
          alt={
            isSquad
              ? "A three-operative fireteam overlooks the mountains and research stations of Verdant Reach"
              : m.location + " deployment zone"
          }
        />
        <div className="ex-hero-shade" />
        <div className="ex-hero-layout">
          <div className="ex-hero-copy">
            <div className="ex-hero-kicker">
              <span>
                <i /> MCWUT ARCADE
              </span>
              <b /> {isSquad ? "ROGUELITE EXPANSION" : m.short.toUpperCase()}
            </div>
            <h1>
              {isSquad ? "WILD" : m.headline[0]}
              <em>{isSquad ? "FRONTIER" : m.headline[1]}</em>
            </h1>
            <p>
              {isSquad
                ? "A new frontier. A squad that evolves. Drop into Verdant Reach and build a fireteam unlike your last."
                : m.description}
            </p>
            <div className="ex-actions">
              <button className="nr-primary" onClick={launch}>
                <Icon name="play" />
                {isSquad
                  ? "DEPLOY SQUAD"
                  : playlist === "range"
                    ? "ENTER RANGE"
                    : "DEPLOY NOW"}
                <Icon name="arrow" />
              </button>
              <button
                className="ex-brief-button"
                onClick={() => onBriefing(true)}
              >
                <Icon name="map" /> Mission briefing
              </button>
            </div>
          </div>
          <span className="ex-hero-stamp">
            <i /> {isSquad ? "OP. 05 / WILD FRONTIER" : "LIVE OPERATION"}
          </span>
        </div>
        <div className="ex-hero-data">
          <span>
            <Icon name="map" />
            {m.location}
          </span>
          <i />
          <span>
            <Icon name="users" />
            {isSquad ? "8 squads · 24 operatives" : m.players}
          </span>
          <i />
          <span>
            <Helix />
            {isSquad ? "Squad mutations" : m.duration}
          </span>
          <b className="ex-telemetry">
            <u /> SIGNAL SECURE <i />
          </b>
        </div>
      </section>
      <div className="ex-command-grid">
        <div className="ex-command-left">
          <section>
            <Title
              title="Operation playlists"
              num="03"
              action={
                <button
                  className="ex-minor"
                  onClick={() => onPlaylist("range")}
                >
                  <Icon name="crosshair" /> Firing range <span>↗</span>
                </button>
              }
            />
            <div className="ex-playlist-row">
              {(["squad", "survival", "blitz"] as Playlist[]).map((id, i) => {
                const x = MODES[id],
                  picked = playlist === id;
                return (
                  <button
                    key={id}
                    className={"ex-playlist " + (picked ? "picked" : "")}
                    onClick={() => onPlaylist(id)}
                    aria-label={`Select ${x.name}`}
                    aria-pressed={picked}
                  >
                    <img src={x.image} alt="" />
                    <div className="ex-pl-shade" />
                    <div className="ex-pl-top">
                      <span className={"ex-pl-tag " + id}>
                        {id === "squad" ? (
                          <Helix />
                        ) : (
                          <Icon name={id === "blitz" ? "bolt" : "shield"} />
                        )}{" "}
                        {id === "squad" ? "ROGUELITE" : x.label}
                      </span>
                      <small>0{i + 1}</small>
                    </div>
                    <div className="ex-pl-copy">
                      <span>{x.location}</span>
                      <h3>{x.name}</h3>
                      <div>
                        <Icon name="users" />
                        {id === "squad" ? "Trios" : "Solo"}
                        <i />
                        {id === "blitz"
                          ? "Fast storm"
                          : id === "squad"
                            ? "8 squads"
                            : "24 operatives"}
                      </div>
                    </div>
                    <span className="ex-pl-check">
                      <Icon name={picked ? "check" : "arrow"} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="ex-evolution-panel">
            <div className="ex-archive-emblem">
              <Helix />
            </div>
            <div>
              <span className="ex-eyebrow">ROGUELITE PROGRESSION</span>
              <h3>Mutation archive</h3>
              <p>Discover mutations. Combine traits. Unlock apex evolutions.</p>
            </div>
            <div className="ex-archive-decoration" aria-hidden="true">
              {(["assault", "guardian", "synapse"] as Branch[]).map((b) => (
                <div key={b}>
                  <img src={`./images/relic-${b}.webp`} alt="" />
                </div>
              ))}
            </div>
            <button
              className="ex-archive-link"
              onClick={() => setPanel("archive")}
            >
              <span>
                {String(profile.discovered.length).padStart(2, "0")} <i>/ 12</i>
              </span>
              <b>
                VIEW ARCHIVE <Icon name="arrow" />
              </b>
            </button>
          </section>
        </div>
        <aside className="ex-squad-module">
          <Title
            title="Your squad"
            action={
              <span className="ex-ready-badge">
                <i />
                {isSquad ? "3 / 3 READY" : "RESERVE"}
              </span>
            }
          />
          <div className="ex-roster-frame">
            <div className="ex-team-name">
              <Flag />
              <span>FIRETEAM ECHO</span>
              <i />
              <small>TRIOS</small>
            </div>
            <div className="ex-roster-list">
              {roster.map((a, i) => {
                const ag = agentById(a);
                return (
                  <button
                    key={a}
                    onClick={() => setPanel("team")}
                    className="ex-member"
                  >
                    <div className="ex-portrait">
                      <img src={`./images/${a}-avatar.webp`} alt="" />
                      <i
                        style={{
                          background:
                            i === 0
                              ? "var(--nr-lime)"
                              : SPECIALISTS[ag.id].color,
                        }}
                      />
                    </div>
                    <div className="ex-member-name">
                      <small>
                        {i === 0
                          ? "SQUAD LEADER"
                          : SPECIALISTS[ag.id].role.toUpperCase()}
                      </small>
                      <b>{ag.name}</b>
                    </div>
                    <span className={i === 0 ? "is-you" : ""}>
                      {i === 0 ? "YOU" : "AI"}
                    </span>
                  </button>
                );
              })}
            </div>
            <button className="ex-manage" onClick={() => setPanel("team")}>
              <Icon name="users" /> Manage squad <Icon name="arrow" />
            </button>
          </div>
        </aside>
      </div>
      <div className="ex-world-strip">
        <div className="ex-map-mini">
          <AtlasGraphic selected={sector} compact />
        </div>
        <div>
          <span className="ex-eyebrow">EXPANDED WORLD / 06 SECTORS</span>
          <h3>Verdant Reach</h3>
          <p>
            Insertion: <strong>{districtById(sector).name}</strong> <i>·</i> 4×
            the original map area
          </p>
        </div>
        <button className="ex-brief-button" onClick={() => setPanel("atlas")}>
          <Icon name="map" /> Explore map <span>↗</span>
        </button>
      </div>
      {panel === "team" && (
        <SquadConfig
          profile={profile}
          op={op}
          onClose={close}
          onLeader={() => {
            close();
            onPersonnel();
          }}
          onSave={(s) => {
            onWingmen(s);
            close();
          }}
        />
      )}
      {panel === "archive" && (
        <MutationArchive profile={profile} onClose={close} />
      )}
      {panel === "atlas" && (
        <ExpeditionAtlas
          initial={sector}
          onClose={close}
          onChoose={(id) => {
            onSector(id);
            setPanel(null);
          }}
        />
      )}
      {briefing && (
        <ExDialog
          wide
          title="Mission briefing"
          eyebrow="OPERATION 05 / WILD FRONTIER"
          onClose={() => onBriefing(false)}
        >
          <div className="ex-brief-art">
            <img
              src="./images/frontier-squad.webp"
              alt="Wild Frontier expedition"
            />
            <span>
              FIELD INTELLIGENCE <b>05—A</b>
            </span>
          </div>
          <div className="ex-brief-steps">
            {[
              [
                "01",
                "Assemble",
                "Lead two AI wingmates against seven rival trios. Pick your drop sector in the atlas.",
              ],
              [
                "02",
                "Adapt",
                "Draft a starting mutation. Gain Flux from eliminations, new sectors, and survival to earn more.",
              ],
              [
                "03",
                "Ascend",
                "Reach the final three squads or storm phase five to choose a powerful apex evolution.",
              ],
            ].map(([n, t, body]) => (
              <div key={n}>
                <small>{n} /</small>
                <h3>{t}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
          <div className="ex-threat-select">
            <div>
              <span className="ex-eyebrow">EXPEDITION THREAT</span>
              <p>Win a run to unlock the next intensity.</p>
            </div>
            <div>
              {([1, 2, 3] as Threat[]).map((t) => (
                <button
                  key={t}
                  disabled={t > profile.highestThreat}
                  aria-pressed={t === profile.threat}
                  className={profile.threat === t ? "active" : ""}
                  onClick={() => onThreat(t)}
                  title={
                    t > profile.highestThreat
                      ? "Win the previous tier to unlock"
                      : `${THREATS[t].name}: ${Math.round(THREATS[t].xp * 100)}% XP`
                  }
                >
                  {t > profile.highestThreat ? (
                    <Icon name="lock" />
                  ) : (
                    <Icon name="shield" />
                  )}
                  {THREATS[t].name}
                </button>
              ))}
            </div>
            <small>
              {profile.threat === 1
                ? "Baseline enemy strength · standard XP"
                : `+${Math.round((THREATS[profile.threat].health - 1) * 100)}% enemy health · +${Math.round((THREATS[profile.threat].damage - 1) * 100)}% incoming damage · +${Math.round((THREATS[profile.threat].xp - 1) * 100)}% XP`}
            </small>
          </div>
          <div className="ex-dialog-actions">
            <button
              className="ex-brief-button"
              onClick={() => {
                onBriefing(false);
                onManual();
              }}
            >
              Controls & field manual <Icon name="arrow" />
            </button>
            <button
              className="nr-primary"
              onClick={() => {
                onBriefing(false);
                onPlaylist("squad");
                onStart();
              }}
            >
              DEPLOY SQUAD <Icon name="play" />
            </button>
          </div>
        </ExDialog>
      )}
    </>
  );
}
