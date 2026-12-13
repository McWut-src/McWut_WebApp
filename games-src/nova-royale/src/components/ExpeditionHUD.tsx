import { useEffect, useRef, type CSSProperties } from "react";
import type { HudSnapshot } from "../game/engine";
import {
  APEX,
  BRANCHES,
  MUTATIONS,
  type Branch,
  type MutationId,
} from "../game/expedition";
import { Icon } from "./ui";
import { Helix } from "./ExpeditionHub";
import "./expedition-hud.css";

type Run = NonNullable<HudSnapshot["expedition"]>;
export function SquadReadout({
  run,
  onFormation,
}: {
  run: Run;
  onFormation: () => void;
}) {
  return (
    <div className="ex-live-roster">
      <div className="ex-live-heading">
        <Icon name="users" /> FIRETEAM ECHO{" "}
        <span>{run.crew.filter((e) => e.alive).length}/3</span>
      </div>
      {run.crew.map((e) => (
        <div
          key={e.id}
          className={"ex-live-member " + (!e.alive ? "down" : "")}
        >
          <img src={`./images/${e.agent}-avatar.webp`} alt="" />
          <div>
            <b>
              {e.name}
              <small>{e.id === 0 ? "YOU" : "AI"}</small>
            </b>
            <i>
              <span
                style={{
                  width: `${e.alive ? (e.hp / e.maxHp) * 100 : e.revive * 100}%`,
                }}
              />
            </i>
          </div>
          <em>
            {e.alive ? e.hp : e.down > 0 ? `${Math.ceil(e.down)}s` : "OUT"}
          </em>
        </div>
      ))}
      <button
        className="ex-formation"
        onClick={onFormation}
        aria-label="Switch squad formation"
      >
        <kbd>V</kbd>
        {run.formation === "close" ? "CLOSE FORMATION" : "SPREAD FORMATION"}
        <Icon name="refresh" />
      </button>
      <div className="ex-flux">
        <div>
          <Helix />
          <b>{run.apex ? "APEX ACTIVE" : "SQUAD FLUX"}</b>
          <small>
            {run.flux}/{run.target}
          </small>
        </div>
        <i>
          <span
            style={{
              width: `${Math.min(100, (run.flux / run.target) * 100)}%`,
            }}
          />
        </i>
        {run.build.length > 0 && (
          <p>
            {run.build.map((id) => (
              <span
                title={`${MUTATIONS[id].name}: ${MUTATIONS[id].effect}`}
                key={id}
                style={{ color: BRANCHES[MUTATIONS[id].family].color }}
              >
                <Icon name={MUTATIONS[id].icon} />
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
export function DraftScreen({
  run,
  onChoose,
  onReroll,
  onPause,
  known,
}: {
  run: Run;
  onChoose: (id: MutationId) => void;
  onReroll: () => void;
  onPause: () => void;
  known: readonly MutationId[];
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, [run.draft?.id]);
  const draft = run.draft;
  if (!draft) return null;
  const apex = draft.kind === "apex";
  return (
    <div
      className={"ex-draft " + (apex ? "ex-draft-apex" : "")}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ex-draft-title"
      ref={box}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const bs = Array.from(
          box.current?.querySelectorAll<HTMLButtonElement>(
            "button:not(:disabled)",
          ) ?? [],
        );
        if (
          e.shiftKey &&
          (document.activeElement === bs[0] ||
            document.activeElement === box.current)
        ) {
          e.preventDefault();
          bs[bs.length - 1]?.focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === bs[bs.length - 1]
        ) {
          e.preventDefault();
          bs[0]?.focus();
        }
      }}
    >
      <div className="ex-draft-wrap">
        <header>
          <span>
            <Helix /> FRONTIER PROTOCOL
          </span>
          <span>
            <i /> SIMULATION PAUSED{" "}
            <button onClick={onPause} aria-label="Open pause menu">
              <Icon name="menu" />
            </button>
          </span>
        </header>
        <div className="ex-draft-title">
          <span className="ex-eyebrow">
            {apex
              ? "ENDGAME / APEX THRESHOLD"
              : draft.kind === "insertion"
                ? "INSERTION / ORIGIN DRAFT"
                : `EVOLUTION ${String(run.build.length + 1).padStart(2, "0")} / FLUX THRESHOLD`}
          </span>
          <h2 id="ex-draft-title">
            {apex ? "Ascend your squad." : "Evolve your squad."}
          </h2>
          <p>
            {apex
              ? "One apex evolution. A completely different final fight."
              : draft.kind === "insertion"
                ? "Choose a starting mutation. Your entire fireteam inherits its effect."
                : "Choose a mutation for the rest of this run. Pair two of one family for a synergy bonus."}
          </p>
        </div>
        <div className="ex-draft-cards" key={draft.id}>
          {draft.cards.map((id, i) => {
            const m = MUTATIONS[id],
              b = BRANCHES[m.family],
              count = run.build.filter(
                (g) => MUTATIONS[g].family === m.family,
              ).length;
            return (
              <button
                key={id}
                onClick={() => onChoose(id)}
                className="ex-draft-card"
                style={{ "--gene": b.color } as CSSProperties}
              >
                <div className="ex-card-meta">
                  <span>{apex ? "APEX" : b.name.toUpperCase()}</span>
                  <small>{m.code}</small>
                </div>
                <div className="ex-gene-art">
                  <div />
                  <img
                    className="ex-relic-render"
                    src={`./images/relic-${m.family}.webp`}
                    alt=""
                  />
                </div>
                <span className="ex-card-kind">
                  {known.includes(id) ? "ARCHIVED TRAIT" : "UNDISCOVERED TRAIT"}
                </span>
                <h3>{m.name}</h3>
                <p>{m.effect}</p>
                <span className="ex-card-stat">
                  <Icon name={m.icon} />
                  {m.stat}
                </span>
                <div className="ex-card-synergy">
                  {count === 1 ? (
                    <>
                      <Icon name="spark" /> Activates {b.label}: {b.synergy}
                    </>
                  ) : count > 1 ? (
                    <>
                      <Icon name="check" />
                      {b.label} resonance active
                    </>
                  ) : (
                    <>
                      <i /> {b.name} family · 1 of 2
                    </>
                  )}
                </div>
                <div className="ex-card-install">
                  <kbd>{i + 1}</kbd> SELECT MUTATION <Icon name="arrow" />
                </div>
              </button>
            );
          })}
        </div>
        <footer>
          <span>
            <i /> RUN #{run.seed}
          </span>
          {!apex ? (
            <button
              disabled={
                run.rerolls === 0 ||
                run.build.filter((x) => !APEX.includes(x)).length >= 6
              }
              onClick={onReroll}
            >
              <Icon name="refresh" /> REDRAW <b>{run.rerolls}</b>
            </button>
          ) : (
            <span>FINAL EVOLUTION</span>
          )}
          <span>
            CHOOSE <kbd>1</kbd>
            <kbd>2</kbd>
            <kbd>3</kbd> OR CLICK
          </span>
        </footer>
      </div>
    </div>
  );
}
export function DownedOverlay({ run }: { run: Run }) {
  const you = run.crew[0];
  if (you.alive || !you.down) return null;
  return (
    <div className="ex-downed">
      <Icon name="heart" />
      <div>
        <strong>Leader down</strong>
        <p>
          {you.revive > 0
            ? "Revive in progress — stay with your squad."
            : "Your wingmates are moving to revive you."}
        </p>
        <i>
          <span style={{ width: `${you.revive * 100}%` }} />
        </i>
      </div>
      <b>{Math.ceil(you.down)}s</b>
    </div>
  );
}
export function BuildSummary({ build }: { build: MutationId[] }) {
  const links = (Object.keys(BRANCHES) as Branch[]).filter(
    (f) => build.filter((id) => MUTATIONS[id].family === f).length >= 2,
  );
  return (
    <div className="ex-build-summary">
      {build.map((id) => (
        <span key={id} style={{ color: BRANCHES[MUTATIONS[id].family].color }}>
          <Icon name={MUTATIONS[id].icon} />
          {MUTATIONS[id].name}
        </span>
      ))}
      {links.map((f) => (
        <b key={f} style={{ color: BRANCHES[f].color }}>
          <Helix />
          {BRANCHES[f].label} resonance
        </b>
      ))}
    </div>
  );
}
