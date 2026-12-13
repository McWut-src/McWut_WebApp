import { useEffect, useRef, useState, useId } from "react";
import {
  DISTRICTS,
  FIELD,
  districtById,
  type DistrictId,
} from "../game/expedition";
import type { HudSnapshot } from "../game/engine";
import { Icon } from "./ui";

// Vector topography; same normalized coordinate system as the playable field.
function height(x: number, y: number) {
  return (
    Math.sin(x * 0.013 + Math.sin(y * 0.021)) * 1.4 +
    Math.cos(y * 0.027 - x * 0.006) * 0.83 +
    Math.sin(x * 0.033 + y * 0.018) * 0.31 +
    Math.cos(x * 0.007 - y * 0.011) * 0.7
  );
}
const contours = Array.from({ length: 29 }, (_, i) => {
  let path = "";
  const h = -3.5 + i * 0.25,
    step = 8;
  for (let y = 0; y < 420; y += step)
    for (let x = 0; x < 660; x += step) {
      const p = [
          [x, y],
          [x + step, y],
          [x + step, y + step],
          [x, y + step],
        ],
        v = p.map(([a, b]) => height(a, b));
      const pts: number[][] = [];
      for (let n = 0; n < 4; n++) {
        const m = (n + 1) % 4;
        if (v[n] > h !== v[m] > h) {
          const f = (h - v[n]) / (v[m] - v[n]);
          pts.push([
            p[n][0] + (p[m][0] - p[n][0]) * f,
            p[n][1] + (p[m][1] - p[n][1]) * f,
          ]);
        }
      }
      for (let n = 0; n + 1 < pts.length; n += 2)
        path += `M${pts[n][0].toFixed(1)},${pts[n][1].toFixed(1)}L${pts[n + 1][0].toFixed(1)},${pts[n + 1][1].toFixed(1)}`;
    }
  return path;
});
export function AtlasGraphic({
  selected = "canopy",
  onSelect,
  snap,
  compact = false,
}: {
  selected?: DistrictId;
  onSelect?: (id: DistrictId) => void;
  snap?: HudSnapshot;
  compact?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const k = 660 / FIELD.w;
  return (
    <svg
      className="ex-atlas-art"
      viewBox="0 0 660 420"
      role="img"
      aria-label="Tactical map of the six frontier sectors"
    >
      <defs>
        <pattern
          id={`gr${uid}`}
          width="41.25"
          height="42"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M41.25 0H0V42"
            fill="none"
            stroke="#c2cda3"
            strokeOpacity=".17"
            strokeWidth="1"
          />
        </pattern>
        <radialGradient id={`li${uid}`}>
          <stop stopColor="#586648" />
          <stop offset="1" stopColor="#232d25" />
        </radialGradient>
      </defs>
      <rect width="660" height="420" fill={`url(#li${uid})`} />
      <g fill="none" stroke="#c2d2a7" strokeOpacity=".31" strokeWidth=".73">
        {contours.map((d, i) => (
          <path d={d} key={i} strokeWidth={i % 4 === 0 ? 1.25 : 0.65} />
        ))}
      </g>
      <rect width="660" height="420" fill={`url(#gr${uid})`} />
      <g
        fill="none"
        stroke="#c7c292"
        strokeOpacity=".6"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      >
        {DISTRICTS.map((d) => (
          <path
            key={d.id}
            d={`M330 210 Q${(d.x * 0.55 + FIELD.w * 0.22) * k} ${(d.y + 125) * k} ${d.x * k} ${d.y * k}`}
          />
        ))}
      </g>
      {snap && (
        <>
          <g fill="#c7d4bc" opacity=".48">
            {snap.obstacles.map((w, i) => (
              <rect
                x={w.x * k}
                y={w.y * k}
                width={w.w * k}
                height={w.h * k}
                key={i}
              />
            ))}
          </g>
          <circle
            cx={snap.zone.x * k}
            cy={snap.zone.y * k}
            r={snap.zone.r * k}
            fill="#9fe8d708"
            stroke="#9ae1dd"
            strokeWidth="2"
          />
          <circle
            cx={snap.zone.x * k}
            cy={snap.zone.y * k}
            r={snap.zone.nr * k}
            fill="none"
            stroke="#d6e5ca"
            strokeDasharray="5 5"
          />
          {snap.dots
            .filter((d) => d.alive)
            .map((d, i) => (
              <circle
                key={i}
                cx={d.x * k}
                cy={d.y * k}
                r={d.you ? 5 : d.ally ? 3.8 : 2.1}
                fill={d.you ? "#d5ff81" : d.ally ? "#91e7e3" : "#e39975"}
                stroke={d.you ? "white" : "none"}
              />
            ))}
        </>
      )}
      {DISTRICTS.map((d) => (
        <g
          key={d.id}
          transform={`translate(${d.x * k},${d.y * k})`}
          onClick={() => onSelect?.(d.id)}
          style={{ cursor: onSelect ? "pointer" : "default" }}
        >
          {!snap && (
            <>
              <circle
                r={selected === d.id ? 16 : 9}
                fill={selected === d.id ? "#c6fa7830" : "#222a21cc"}
                stroke={selected === d.id ? "#c6fa78" : "#a8b99b"}
                strokeWidth={selected === d.id ? 1.5 : 1}
              />
              <path
                d="M0-4 4 0 0 4-4 0Z"
                fill={selected === d.id ? "#d1ff8b" : "#ced8c4"}
              />
            </>
          )}
          {!compact && (
            <>
              <rect
                x="-51"
                y={snap ? 12 : 20}
                width="102"
                height="16"
                rx="2"
                fill="#121a15d9"
              />
              <text
                textAnchor="middle"
                y={snap ? 23 : 31}
                fill={selected === d.id ? "#d1ff91" : "#d5dece"}
                fontFamily="Barlow Condensed,sans-serif"
                fontSize="11"
                letterSpacing="1.1"
              >
                {d.name.toUpperCase()}
              </text>
            </>
          )}
        </g>
      ))}
      <g fill="#b6c4a8" fontSize="7" fontFamily="monospace" letterSpacing="1">
        <text x="12" y="18">
          VR—05 // TERRAIN SURVEY
        </text>
        <text x="605" y="404">
          N ↑
        </text>
      </g>
    </svg>
  );
}
export default function ExpeditionAtlas({
  initial,
  onClose,
  onChoose,
  snap,
}: {
  initial: DistrictId;
  onClose: () => void;
  onChoose: (id: DistrictId) => void;
  snap?: HudSnapshot;
}) {
  const [selected, setSelected] = useState(initial);
  const d = districtById(selected),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="ex-dialog ex-atlas-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="ex-dialog-head">
        <div>
          <span className="ex-eyebrow">FRONTIER COMMAND / TACTICAL INTEL</span>
          <h2>Sector atlas</h2>
        </div>
        <button
          className="nr-icon-button"
          onClick={onClose}
          aria-label="Close sector atlas"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="ex-atlas-content">
        <div className="ex-chart">
          <AtlasGraphic
            selected={selected}
            onSelect={setSelected}
            snap={snap}
          />
          <div className="ex-chart-caption">
            <span>
              <i /> {snap ? "LIVE TELEMETRY" : "VERDANT REACH"}
            </span>
            <span>4,400 × 2,800 UNITS</span>
          </div>
        </div>
        <div className="ex-atlas-list">
          <p>{snap ? "Select a rally point" : "Choose an insertion sector"}</p>
          {DISTRICTS.map((site) => (
            <button
              key={site.id}
              aria-pressed={selected === site.id}
              className={selected === site.id ? "active" : ""}
              onClick={() => setSelected(site.id)}
            >
              <small>{site.code}</small>
              <b>{site.name}</b>
              {selected === site.id && <Icon name="check" />}
            </button>
          ))}
        </div>
      </div>
      <div className="ex-atlas-details">
        <div>
          <span className="ex-eyebrow">
            {d.biome.toUpperCase()} / {d.risk.toUpperCase()}
          </span>
          <h3>{d.name}</h3>
          <p>{d.detail}</p>
        </div>
        <button className="nr-primary" onClick={() => onChoose(selected)}>
          <Icon name="map" />
          {snap ? "MARK RALLY POINT" : "SET INSERTION"}
        </button>
      </div>
    </dialog>
  );
}
