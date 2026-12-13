import { useId } from "react";
import type { WeaponId } from "../game/data";

/** Original, layered side elevations of the five fictional arena weapons. */
export default function ArmoryArt({
  weapon,
  className = "",
}: {
  weapon: WeaponId;
  className?: string;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const metal = `url(#m${id})`,
    edge = `url(#e${id})`,
    grip = `url(#g${id})`;
  const glow = {
    pistol: "#c7f77b",
    smg: "#74dfcb",
    shotgun: "#ffae72",
    rail: "#dda5f5",
    rpg: "#f6d574",
  }[weapon];
  return (
    <svg
      className={className}
      viewBox="0 0 520 200"
      role="img"
      aria-label={`${weapon} weapon illustration`}
    >
      <defs>
        <linearGradient id={`m${id}`} x2="0" y2="1">
          <stop stopColor="#8a9691" />
          <stop offset=".22" stopColor="#56615c" />
          <stop offset=".32" stopColor="#39423e" />
          <stop offset=".7" stopColor="#58615c" />
          <stop offset="1" stopColor="#222a26" />
        </linearGradient>
        <linearGradient id={`e${id}`} x2="0" y2="1">
          <stop stopColor="#c0c9c0" />
          <stop offset=".17" stopColor="#78867b" />
          <stop offset=".5" stopColor="#414d45" />
          <stop offset="1" stopColor="#242b27" />
        </linearGradient>
        <pattern
          id={`g${id}`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <rect width="7" height="7" fill="#313a34" />
          <path
            d="m0 7 7-7m-9 2 4-4m3 11 4-4"
            stroke="#566057"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <g
        stroke="#101612"
        strokeWidth="2.4"
        strokeLinejoin="bevel"
        transform={
          weapon === "pistol" ? "translate(80 -5) scale(.94)" : "translate(6 0)"
        }
      >
        {weapon === "pistol" ? (
          <>
            <path fill={grip} d="m93 113 65-2-16 71-14 7-45-7 11-35-6-13z" />
            <path
              fill={metal}
              d="m95 104 150-1-6 16-42 3-14 24-25 2-10-15 9-15-61 6z"
            />
            <path d="m165 119-5 13 7 7h13l10-18" fill="#121a15" />
            <path d="m170 118-2 12 7 2" fill="none" stroke="#93a09a" />
            <path
              fill={metal}
              d="m82 74 20-13h206l8 7-4 35-13 9-202 1-18-11z"
            />
            <path fill={edge} d="m94 74 14-8h198l1 10-124 6-31-3-57 8z" />
            <path fill="#1c2520" d="m196 74 51-2-9 15-48 4z" />
            <path fill="#111711" d="m304 79 19-1-3 16-17 2z" />
            <path fill="#55604a" d="m87 94 73-7 19 8-10 12-76 2z" />
            <path
              d="m108 91-6 14m15-15-6 15m15-15-6 15m16-14-5 14"
              stroke="#202a24"
              strokeWidth="4"
            />
            <path fill={glow} stroke="none" d="m254 87 42-2-4 5-41 2z" />
            <path fill="#202920" d="m109 60 7-7 10 1v9m157-2 4-8h9v10" />
            <circle cx="147" cy="110" r="3" fill="#979d8d" />
            <path fill={metal} d="m80 178 64 4-3 10-61-5z" />
            <path stroke="#7d887b" d="m102 137 38 5m-40 4 37 5m-40 5 37 4" />
          </>
        ) : (
          <>
            <path fill="#232c26" d="m22 86 95 3 32 12-6 19-56 2-54 27-18-4z" />
            <path fill={grip} d="m25 89 16 2-7 50-15 4z" />
            <path fill={edge} d="m44 92 77 4-13 13-67-4z" />
            <path fill="#101713" d="m45 114 39-1-39 19z" />
            <path fill={grip} d="m150 111 38 2-20 61-26-7-5-13z" />
            <path fill={metal} d="m181 119 48 2-7 22-36 1-7-9z" />
            <path fill="#141c17" d="m190 125 29 1-5 11h-23z" />
            <path
              fill={weapon === "rpg" ? "#474f39" : metal}
              d="m120 83 26-12 139-1 27 12-8 34-53 12-116-4-20-13z"
            />
            <path fill={edge} d="m125 84 24-9h134l17 10-15 7-147 2z" />
            <path fill="#303a32" d="m138 97 82-1 13 8-10 14-84-5z" />
            <path fill={glow} stroke="none" d="M151 100h40l-7 5h-35z" />
            {weapon === "smg" && (
              <>
                <path fill={metal} d="m235 122 31-3-8 45-16 11-18-8z" />
                <path fill={grip} d="m241 128 16-2-6 30-18 7z" />
                <path fill={metal} d="m290 80 70 1 14 9-7 16-65 3z" />
                <path fill={edge} d="m366 87 40-1 3 12-43 2z" />
                <path fill={grip} d="m395 82 29-1 1 23-30 1z" />
              </>
            )}
            {weapon === "shotgun" && (
              <>
                <path fill={edge} d="m298 77 149-2 10 6-1 11-157 5z" />
                <path fill={metal} d="m294 100 144-3-5 12-135 4z" />
                <path fill={grip} d="m308 96 70-1 7 7-3 13-77 4z" />
              </>
            )}
            {weapon === "rail" && (
              <>
                <path
                  fill={metal}
                  d="m298 80 43-5 25 8 108-2 4 7-133 14-43-1z"
                />
                <path fill={edge} d="m307 108 37-13 134-2-5 9-122 12-40 3z" />
                <path d="m345 93 121-4" stroke={glow} strokeWidth="3" />
                <path fill={metal} d="m191 69 10-21 58-2 8 9-12 17z" />
                <path fill="#17231e" d="m206 58 44-4-2 10-45 2z" />
                <path fill={glow} d="m246 54 10-1-3 10-8 1z" />
              </>
            )}
            {weapon === "rpg" && (
              <>
                <path
                  fill={metal}
                  d="m276 67 115-9 69 18 15 15-21 20-50 9-114-1z"
                />
                <path
                  fill={grip}
                  d="m309 66 15-2 1 54-17 1zm76-4 12 1 4 54-16 1z"
                />
                <path fill="#4f5d42" d="m416 70 33 9 10 10-18 11-24 4z" />
              </>
            )}
            {weapon !== "rpg" && (
              <g fill="#171f19">
                {Array.from({ length: 9 }, (_, i) => (
                  <rect key={i} x={178 + i * 10} y="66" width="6" height="8" />
                ))}
              </g>
            )}
            <path fill="#19221c" d="m245 97 38-2-7 10-35 2z" />
            <g fill="#93a196">
              {[
                [143, 90],
                [224, 112],
                [280, 84],
                [147, 116],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="2.3" />
              ))}
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
