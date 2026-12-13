import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { AGENTS, type AgentDef, type WeaponId } from "../game/data";

export type IconName =
  | "play"
  | "arrow"
  | "bolt"
  | "shield"
  | "heart"
  | "target"
  | "crown"
  | "close"
  | "sound"
  | "mute"
  | "pause"
  | "map"
  | "skull"
  | "crosshair"
  | "lock"
  | "users"
  | "trophy"
  | "clock"
  | "spark"
  | "mouse"
  | "keyboard"
  | "refresh"
  | "plus"
  | "check"
  | "flame"
  | "grid"
  | "menu"
  | "chevron"
  | "info"
  | "gift"
  | "bomb"
  | "eye";

const PATHS: Record<IconName, ReactNode> = {
  play: <path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor" stroke="none" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  bolt: <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z" />,
  shield: <path d="M12 3 5 6v5.5c0 4.3 3 8 7 9.5 4-1.5 7-5.2 7-9.5V6l-7-3Z" />,
  heart: (
    <path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.6 12 20 12 20Z" />
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
    </>
  ),
  crown: <path d="m3 8 4 3 5-6 5 6 4-3-2 11H5L3 8Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  sound: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M17 8a6 6 0 0 1 0 8M20 5a10 10 0 0 1 0 14" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="m17 9 5 6m0-6-5 6" />
    </>
  ),
  pause: (
    <>
      <path d="M8 5v14M16 5v14" />
    </>
  ),
  map: (
    <>
      <path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  skull: (
    <>
      <path d="M12 3a8 8 0 0 0-8 8v3l2 2v3h3l1 2h4l1-2h3v-3l2-2v-3a8 8 0 0 0-8-8Z" />
      <circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  crosshair: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v5m0 10v5M2 12h5m10 0h5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V8a4 4 0 0 1 8 0v2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20a6 6 0 0 1 12 0M16 5.5a3.2 3.2 0 0 1 0 6M18 20a6 6 0 0 0-3-5.2" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-3 2h6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  spark: (
    <path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8M8.4 15.6l-2.8 2.8" />
  ),
  mouse: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="6" />
      <path d="M12 3v6" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />
    </>
  ),
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 13 4 4L19 7" />,
  flame: (
    <path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-2.5 1-5 1-7.5Z" />
  ),
  grid: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5m0-8h.01" />
    </>
  ),
  bomb: (
    <>
      <circle cx="11" cy="14" r="6.5" />
      <path d="M15.5 9.5 18 7m0 0 1.5-1.5M18 7l2 .5M18 7l-.5-2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  gift: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1.5" />
      <path d="M4 13h16M12 9v11M8 9a2.5 2.5 0 1 1 4-3.5A2.5 2.5 0 1 1 16 9" />
    </>
  ),
};

export function Icon({
  name,
  className,
  strokeWidth = 1.8,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

export function Logo({
  compact = false,
  small = false,
}: {
  compact?: boolean;
  small?: boolean;
}) {
  return (
    <div className="nr-brand" aria-label="Nova Royale">
      <svg viewBox="0 0 49 40" aria-hidden="true">
        <path
          fill="currentColor"
          d="M1 36 13 4h10L11 36zM16 4h10l8 22-6 13zM30 36 42 4h7L37 36z"
        />
      </svg>
      <span
        className={small ? "hidden sm:inline" : ""}
        style={compact ? { fontSize: 24 } : undefined}
      >
        NOVA ROYALE
      </span>
    </div>
  );
}

export function Panel({
  children,
  className,
  glow,
  id,
}: {
  children: ReactNode;
  className?: string;
  glow?: string;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-panel/80 backdrop-blur-sm",
        className,
      )}
      style={glow ? { boxShadow: `0 0 60px -30px ${glow}` } : undefined}
    >
      {children}
    </div>
  );
}

export function SectionLabel({
  children,
  right,
  className,
}: {
  children: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-2">
        <span className="h-3 w-[3px] rounded-full bg-volt" />
        <span className="font-display text-[11px] font-semibold tracking-[0.24em] text-muted">
          {children}
        </span>
      </div>
      {right}
    </div>
  );
}

type BtnVariant = "primary" | "ghost" | "dark" | "danger";

export function Btn({
  children,
  onClick,
  variant = "dark",
  className,
  type = "button",
  disabled,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: BtnVariant;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  title?: string;
}) {
  const variants: Record<BtnVariant, string> = {
    primary:
      "bg-volt text-[#0a1008] hover:bg-[#d7ff72] shadow-[0_10px_40px_-14px_rgba(200,255,62,0.7)] border border-volt",
    ghost:
      "bg-white/[0.03] text-ink border border-white/15 hover:border-volt/50 hover:bg-white/[0.06]",
    dark: "bg-white/[0.04] text-muted border border-white/10 hover:text-ink hover:border-white/25",
    danger:
      "bg-magenta/10 text-magenta border border-magenta/30 hover:bg-magenta/20",
  };
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-[12px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
        variants[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

export function AgentAvatar({
  agent,
  size = 44,
  className,
  ring = true,
}: {
  agent: AgentDef;
  size?: number;
  className?: string;
  ring?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 24%, ${agent.color}55, #0b120f 72%)`,
        boxShadow: ring
          ? `inset 0 0 0 1.5px ${agent.color}66, 0 0 24px -8px ${agent.color}`
          : undefined,
      }}
    >
      {agent.image ? (
        <img
          src={`./images/${agent.id}-avatar.webp`}
          alt={agent.name}
          className="h-full w-full object-cover object-top"
          loading="lazy"
        />
      ) : (
        <>
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 7px)",
            }}
          />
          <span
            className="absolute inset-0 grid place-items-center font-display font-bold"
            style={{ color: agent.color, fontSize: size * 0.4 }}
          >
            {agent.monogram}
          </span>
        </>
      )}
    </div>
  );
}

export function WeaponGlyph({
  id,
  className,
}: {
  id: WeaponId;
  className?: string;
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
  };
  return (
    <svg
      viewBox="0 0 80 32"
      className={cn("h-8 w-auto", className)}
      fill="none"
      aria-hidden="true"
    >
      {id === "pistol" && (
        <g {...common}>
          <path d="M22 9h27l7 4v6H31l-9 2V9Z" />
          <path d="M32 19v8h8l2-8" />
          <path d="M49 13h10" />
        </g>
      )}
      {id === "smg" && (
        <g {...common}>
          <path d="M12 11h37l6 3v5H22l-7 2-3 7h-4l4-9v-8Z" />
          <path d="M37 19v9h7v-9M55 14h10M30 11V6h14v5" />
        </g>
      )}
      {id === "shotgun" && (
        <g {...common}>
          <path d="M10 12h49l8 3v4H28l-10 3-5 7H7l5-9v-8Z" />
          <path d="M34 19v8h8l2-8M59 12h8" />
        </g>
      )}
      {id === "rpg" && (
        <g {...common}>
          <path d="M6 12h56v8H6z" />
          <path d="M62 11l10 5-10 5" />
          <path d="M24 20v8h7l2-8M36 12V7h10v5" />
          <path d="M6 10v12" />
        </g>
      )}
      {id === "rail" && (
        <g {...common}>
          <path d="M8 13h54l10 3-10 3H8z" />
          <path d="M28 19v8h7l2-8M38 13V7h16v6M46 10h14" />
          <circle cx="20" cy="16" r="3" />
        </g>
      )}
    </svg>
  );
}

export function Modal({
  open,
  onClose,
  children,
  title,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title: string;
  wide?: boolean;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const buttons = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLButtonElement>(
          "button:not(:disabled)",
        ) ?? [],
      );
    buttons()[1]?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const all = buttons().slice(1),
        first = all[0],
        last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
    >
      <button
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-md anim-fade"
      />
      <div
        className={cn(
          "relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-panel p-6 shadow-2xl anim-rise sm:rounded-2xl sm:p-8",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg",
        )}
      >
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <div className="mb-2 flex items-center gap-2 font-display text-[10px] font-semibold tracking-[0.3em] text-volt">
              <span className="h-1.5 w-1.5 rounded-full bg-volt" /> FIELD MANUAL
            </div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
              {title}
            </h2>
          </div>
          <button
            aria-label="Close field manual"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-muted transition hover:border-white/40 hover:text-ink"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  color = "#c8ff3e",
  className,
  trackClassName,
}: {
  value: number;
  color?: string;
  className?: string;
  trackClassName?: string;
}) {
  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-white/10",
        trackClassName,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700",
          className,
        )}
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: color,
        }}
      />
    </div>
  );
}

export function agentById(id: string) {
  return AGENTS.find((a) => a.id === id) ?? AGENTS[0];
}
