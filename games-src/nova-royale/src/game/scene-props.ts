import { FIELD } from "./expedition";
import { WEAPONS, type WeaponId } from "./data";
import type { Playlist } from "./operations";
type C = CanvasRenderingContext2D;
export type Solid = { x: number; y: number; w: number; h: number };
const T = Math.PI * 2;
function rect(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  f: string | CanvasGradient,
) {
  c.fillStyle = f;
  c.fillRect(x, y, w, h);
}
function shape(
  c: C,
  p: number[][],
  fill: string | CanvasGradient,
  stroke?: string,
) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = 1;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function oval(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  f: string | CanvasGradient,
  stroke?: string,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, T);
  c.fillStyle = f;
  c.fill();
  if (stroke) {
    c.lineWidth = 1;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function line(
  c: C,
  x: number,
  y: number,
  ex: number,
  ey: number,
  col: string,
  width: number,
) {
  c.strokeStyle = col;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(ex, ey);
  c.stroke();
}
function bevel(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  light = "#9ea79b",
  dark = "#28362d",
) {
  rect(c, x, y, w, h, col);
  rect(c, x, y, w, 1.2, light);
  rect(c, x, y, 1.2, h, light);
  rect(c, x + 1, y + h - 2, w - 1, 2, dark);
  rect(c, x + w - 2, y + 1, 2, h - 1, dark);
}
function vent(c: C, x: number, y: number, w: number, h: number) {
  bevel(c, x, y, w, h, "#34403a");
  for (let j = 2; j < h - 2; j += 3.5) {
    rect(c, x + 2, y + j, w - 4, 1, "#a1a99b");
    rect(c, x + 2, y + j + 1, w - 4, 1.8, "#25302b");
  }
}
function fan(c: C, x: number, y: number, r: number) {
  oval(c, x, y + 2, r + 2, r + 2, "#313f38");
  oval(c, x, y, r, r, "#23312c", "#9ba698");
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 7; i++) {
    c.save();
    c.rotate((i * T) / 7);
    c.fillStyle = "#718078";
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(r * 0.4, -r * 0.7, r * 0.88, -r * 0.25);
    c.quadraticCurveTo(r, 0, r * 0.9, r * 0.2);
    c.quadraticCurveTo(r * 0.5, 0, 0, 0);
    c.fill();
    c.restore();
  }
  oval(c, 0, 0, r * 0.17, r * 0.17, "#9aa99c");
  for (let i = 1; i < 4; i++) {
    c.beginPath();
    c.arc(0, 0, (r * i) / 4, 0, T);
    c.strokeStyle = "#15251dcc";
    c.lineWidth = 1;
    c.stroke();
  }
  line(c, -r, 0, r, 0, "#26372d", 1.5);
  line(c, 0, -r, 0, r, "#26372d", 1.5);
  c.restore();
}
const roofCache = new Map<string, HTMLCanvasElement>();
function roof(w: Solid, index: number, mode: Playlist) {
  const key = [index, w.w, w.h, mode].join(":");
  const old = roofCache.get(key);
  if (old) return old;
  const b = document.createElement("canvas");
  const scale = 1.6;
  b.width = Math.ceil(w.w * scale);
  b.height = Math.ceil(w.h * scale);
  const c = b.getContext("2d")!;
  c.scale(scale, scale);
  const W = w.w,
    H = w.h,
    large = index >= 20 && mode !== "range";
  const metals =
    mode === "blitz"
      ? ["#987653", "#b89564", "#797a6a", "#807360"]
      : ["#7a896e", "#79918a", "#b29970", "#87968b"];
  const a = metals[index % 4];
  bevel(c, 0, 0, W, H, a, "#c4cbb7", "#384a3e");
  const grad = c.createLinearGradient(0, 0, W * 0.32, H);
  grad.addColorStop(0, "#f8efbf13");
  grad.addColorStop(1, "#16261f44");
  rect(c, 1, 1, W - 2, H - 2, grad);
  if (large) {
    bevel(c, 4, 4, W - 8, H - 8, "#737e70");
    for (let x = 8; x < W - 6; x += 15) {
      line(c, x, 6, x, H - 6, "#4e5a4e", 1.5);
      line(c, x + 1.6, 6, x + 1.6, H - 6, "#95a38f", 1);
    }
    bevel(c, 10, 10, W * 0.61, H * 0.76, "#8a9381", "#b7c0a9");
    if (index % 2 === 0) {
      fan(c, W * 0.26, H * 0.45, Math.min(W, H) * 0.23);
      vent(c, W * 0.49, H * 0.25, W * 0.13, H * 0.45);
    } else {
      oval(c, W * 0.34 + 3, H * 0.42 + 6, W * 0.22, H * 0.23, "#3a463c");
      const dish = c.createRadialGradient(
        W * 0.4,
        H * 0.29,
        2,
        W * 0.32,
        H * 0.43,
        W * 0.32,
      );
      dish.addColorStop(0, "#d6d9c9");
      dish.addColorStop(0.42, "#929f94");
      dish.addColorStop(1, "#4e5d53");
      oval(c, W * 0.34, H * 0.4, W * 0.23, H * 0.23, dish, "#bdc3b3");
      for (let j = 0; j < 10; j++) {
        let an = (j * T) / 10;
        line(
          c,
          W * 0.38,
          H * 0.31,
          W * 0.34 + Math.cos(an) * W * 0.23,
          H * 0.4 + Math.sin(an) * H * 0.23,
          "#5c6a6099",
          0.8,
        );
      }
      line(c, W * 0.34, H * 0.42, W * 0.43, H * 0.13, "#34473b", 3);
      oval(c, W * 0.43, H * 0.13, 3.5, 2.5, "#d2dac7");
    }
    bevel(c, W * 0.76, 9, W * 0.17, H * 0.8, "#37473d");
    for (let j = 0; j < 3; j++) {
      const x = W * 0.77 + j * W * 0.05;
      rect(c, x, 13, 4, H * 0.7, "#82917d");
      rect(c, x, 13, 1.3, H * 0.7, "#b9c3a9");
      for (let k = 0; k < 3; k++)
        rect(c, x - 1, 17 + k * H * 0.21, 6, 2.5, "#414d40");
    }
    rect(c, 10, H - 9, 19, 3, "#e3c873");
    rect(c, 11, H - 9, 3, 3, "#484b39");
  } else if (W < 80 && H < 82) {
    bevel(c, 4, 4, W - 8, H - 8, index % 2 ? "#67725a" : "#8a7b5f");
    shape(
      c,
      [
        [5, 4],
        [11, 4],
        [W - 5, H - 9],
        [W - 5, H - 3],
      ],
      "#bdc4a888",
      "#53604c",
    );
    shape(
      c,
      [
        [W - 10, 4],
        [W - 4, 4],
        [10, H - 4],
        [4, H - 4],
      ],
      "#a2b094",
      "#586650",
    );
    rect(c, 1, H * 0.46, W - 2, 5, "#29372b");
    rect(c, W * 0.44, H * 0.43, 8, 9, "#b7bda5");
    rect(c, W * 0.44 + 2, H * 0.43 + 2, 4, 4, "#455442");
  } else {
    const vertical = H > W;
    const span = vertical ? H : W;
    for (let j = 7; j < span - 7; j += 8) {
      if (vertical) {
        rect(c, 3, j, W - 6, 2, "#32433577");
        rect(c, 3, j + 2, W - 6, 1, "#dbe2cb77");
      } else {
        rect(c, j, 3, 3, H - 6, "#30423477");
        rect(c, j + 3, 3, 1.2, H - 6, "#d3dec188");
      }
    }
    if (W > 100) {
      rect(c, 5, 4, W - 10, 2, "#e1e6d070");
      rect(c, 6, H - 6, W - 12, 2, "#2b3b3044");
      rect(c, W * 0.57, H * 0.25, Math.min(W * 0.28, 48), H * 0.4, "#68735f");
      c.font = "700 8px 'Barlow Condensed',sans-serif";
      c.textAlign = "center";
      c.fillStyle = "#dbe0c8";
      c.fillText(
        `NR — ${String(index + 1).padStart(2, "0")}`,
        W * 0.57 + Math.min(W * 0.14, 24),
        H * 0.53,
      );
      rect(c, 8, H * 0.33, 6, H * 0.3, "#c6be81");
      if (index % 3 === 1) vent(c, 21, 6, 26, H - 13);
    }
  }
  for (const xx of [2, W - 7])
    for (const yy of [2, H - 7]) {
      bevel(c, xx, yy, 5, 5, "#405043");
      rect(c, xx + 1, yy + 1, 1.5, 1.5, "#bac2af");
    }
  let seed = index + 451;
  for (let j = 0; j < (W * H) / 13; j++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const x = seed % Math.floor(W);
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const y = seed % Math.floor(H);
    rect(
      c,
      x,
      y,
      j % 7 === 0 ? 3 : 0.8,
      0.8,
      j % 3 ? "#1a281919" : "#ecf2d12a",
    );
  }
  roofCache.set(key, b);
  return b;
}
export function castStructureShadow(c: C, w: Solid, i: number) {
  const e = i >= 20 ? 28 : 14;
  shape(
    c,
    [
      [w.x, w.y + 2],
      [w.x + w.w, w.y],
      [w.x + w.w + e, w.y + e * 1.25],
      [w.x + w.w + e, w.y + w.h + e * 1.25],
      [w.x + e, w.y + w.h + e * 1.25],
      [w.x, w.y + w.h],
    ],
    "#0a151b55",
  );
  c.save();
  c.shadowColor = "#0b1715aa";
  c.shadowBlur = 9;
  c.shadowOffsetY = 5;
  rect(c, w.x, w.y, w.w, w.h, "#25332a");
  c.restore();
}
export function drawStructure(
  c: C,
  w: Solid,
  i: number,
  mode: Playlist,
  cx: number,
  cy: number,
) {
  const height = i >= 20 ? 29 : w.w < 80 && w.h < 80 ? 15 : 18;
  const dx = Math.max(
    -13,
    Math.min(13, ((w.x + w.w / 2 - cx) * height) / 1400),
  );
  const dy =
    -height + Math.max(-7, Math.min(7, ((w.y + w.h / 2 - cy) * height) / 1700));
  const x = w.x,
    y = w.y,
    W = w.w,
    H = w.h;
  const side = dx < 0 ? x + W : x;
  shape(
    c,
    [
      [side, y],
      [side + dx, y + dy],
      [side + dx, y + H + dy],
      [side, y + H],
    ],
    dx < 0 ? "#354137" : "#626f5a",
  );
  const g = c.createLinearGradient(0, y + H + dy, 0, y + H);
  g.addColorStop(0, mode === "blitz" ? "#9e835e" : "#7f8875");
  g.addColorStop(0.19, mode === "blitz" ? "#6c5844" : "#4c5b4e");
  g.addColorStop(1, "#2e3b30");
  shape(
    c,
    [
      [x + dx, y + H + dy],
      [x + W + dx, y + H + dy],
      [x + W, y + H],
      [x, y + H],
    ],
    g,
  );
  for (let j = 8; j < W - 4; j += 14) {
    line(c, x + j + dx, y + H + dy + 2, x + j, y + H - 1, "#28362a77", 2);
  }
  if (i >= 20 && mode !== "range") {
    const hh = -dy - 5;
    rect(c, x + W * 0.33, y + H + dy + 3, W * 0.22, hh, "#25382e");
    rect(c, x + W * 0.33 + 1, y + H + dy + 4, W * 0.22 - 2, 1.5, "#b2c5b5");
    rect(c, x + W * 0.58, y + H + dy + 3, 5, 3, "#b8eb8e");
    for (let j = 0; j < 3; j++)
      rect(c, x + 9 + j * 7, y + H + dy + 4, 3, hh - 3, "#2b3629");
  }
  c.drawImage(roof(w, i, mode), x + dx, y + dy, W, H);
  line(c, x + dx, y + H + dy, x + W + dx, y + H + dy, "#c4d0af8c", 1.3);
  if (W > 70 && H < 80) {
    rect(c, x + 8, y + H - 6, 24, 3, "#c4b971");
    for (let k = 0; k < 4; k++)
      rect(c, x + 9 + k * 6, y + H - 6, 2, 3, "#454c3c");
    rect(
      c,
      x + W - 16,
      y + H - 6,
      9,
      2,
      mode === "range" ? "#97dbe2" : "#aaba84",
    );
  }
}
export function drawFuelDrum(
  c: C,
  x: number,
  y: number,
  r: number,
  hp: number,
  t: number,
) {
  c.save();
  c.translate(x, y);
  oval(c, 5, 6, r + 3, r * 0.76, "#141c1580");
  const body = c.createLinearGradient(-r, 0, r, 0);
  body.addColorStop(0, "#512c1e");
  body.addColorStop(0.25, "#ce7748");
  body.addColorStop(0.5, "#ae5b33");
  body.addColorStop(1, "#613a27");
  oval(c, 0, 4, r, r * 0.74, body);
  rect(c, -r, -4, r * 2, 8, body);
  oval(c, 0, -5, r, r * 0.76, "#d48c55", "#443a2c");
  oval(c, 0, -5, r - 2, r * 0.75 - 2, "#aa673c", "#deb07b");
  oval(c, -r * 0.42, -9, 2.7, 2.2, "#473f32", "#bb9e79");
  c.save();
  c.translate(3, -3);
  shape(
    c,
    [
      [0, -6],
      [6, 4],
      [-6, 4],
    ],
    "#dbc77c",
    "#494735",
  );
  shape(
    c,
    [
      [0, -3],
      [2, 0.5],
      [0.5, 2.5],
      [-1.5, 2],
      [-2, 0],
    ],
    "#524133",
  );
  c.restore();
  line(c, -r + 2, 2, -r + 2, 6, "#ebac79", 1.5);
  if (hp < 23) {
    c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 8);
    oval(c, 6, -9, 3, 2.8, "#fff2b6");
  }
  c.restore();
}
export function drawPickup(
  c: C,
  l: { x: number; y: number; kind: string; weapon?: WeaponId; bob: number },
  t: number,
  near: boolean,
) {
  const { x, y } = l,
    col =
      l.kind === "weapon"
        ? WEAPONS[l.weapon!].color
        : l.kind === "health"
          ? "#bded7b"
          : l.kind === "shield"
            ? "#91e3dd"
            : "#e5ab6d";
  const lift = Math.sin(t * 2.5 + l.bob) * 1.7;
  c.save();
  c.translate(x, y);
  oval(c, 3, 7, 16, 6, "#06130e66");
  c.globalAlpha = 0.65;
  c.strokeStyle = col;
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(0, 4, 21, 12, 0, 0, T);
  c.stroke();
  c.globalAlpha = 1;
  c.translate(0, lift);
  if (l.kind === "shield") {
    const g = c.createLinearGradient(-6, 0, 6, 0);
    g.addColorStop(0, "#244b4b");
    g.addColorStop(0.4, "#a5e3d5");
    g.addColorStop(0.7, "#59c6c7");
    g.addColorStop(1, "#38575c");
    rect(c, -6, -9, 12, 17, g);
    bevel(c, -6, -11, 12, 4, "#647e7b");
    bevel(c, -6, 6, 12, 3, "#6f8580");
    rect(c, -2, -7, 1.5, 9, "#ddfaf1");
  } else if (l.kind === "grenade") {
    bevel(c, -13, -8, 26, 16, "#4c553f");
    for (const xx of [-6, 6]) {
      oval(c, xx, 0, 4.6, 6, "#6e7954", "#253722");
      line(c, xx - 4, 0, xx + 4, 0, "#344932", 1.6);
      rect(c, xx - 2, -9, 4, 5, "#b9b69b");
      oval(c, xx - 1, -7, 2, 2, "#46523b", "#c4c6ad");
    }
  } else {
    const health = l.kind === "health";
    bevel(c, -15, -7, 30, 17, health ? "#899683" : "#4d5b50");
    bevel(
      c,
      -15,
      -11,
      30,
      16,
      health ? "#b9c6ac" : "#667263",
      health ? "#d6e1ca" : "#8e9c88",
    );
    rect(c, -16, -4, 3, 9, "#34432e");
    rect(c, 13, -4, 3, 9, "#34432e");
    if (health) {
      rect(c, -2, -9, 4, 11, "#3b7042");
      rect(c, -6, -5.5, 12, 4, "#3b7042");
    } else {
      rect(c, -10, -6, 19, 3, "#233027");
      rect(c, -5, -3, 3, 4, "#29342c");
      rect(c, 7, -5, 6, 1.3, "#cad5c2");
      rect(c, -12, 6, 24, 2, col);
      rect(c, -9, 6, 2, 2, "#394935");
      rect(c, 6, 6, 2, 2, "#394935");
    }
  }
  if (near) {
    const label =
      l.kind === "weapon"
        ? WEAPONS[l.weapon!].short
        : l.kind === "health"
          ? "MED KIT"
          : l.kind === "shield"
            ? "SHIELD"
            : "FRAG";
    c.font = "700 9px 'Barlow Condensed',sans-serif";
    const ww = c.measureText(label).width + 12;
    rect(c, -ww / 2, -28, ww, 12, "#101b14dd");
    c.textAlign = "center";
    c.fillStyle = col;
    c.fillText(label, 0, -19);
  }
  c.restore();
}
const imageCache = new Map<string, HTMLImageElement>();
let pending: Promise<void> | null = null;
export function loadMaterials() {
  if (typeof Image === "undefined") return Promise.resolve();
  if (pending) return pending;
  pending = Promise.all(
    ["island-ground", "leaf-litter", "foundry-ground"].map(
      (name) =>
        new Promise<void>((resolve) => {
          const im = new Image();
          im.onload = () => {
            imageCache.set(name, im);
            resolve();
          };
          im.onerror = () => resolve();
          im.src = `./materials/${name}.webp`;
        }),
    ),
  ).then(() => undefined);
  return pending;
}
export function detailGround(c: C, mode: Playlist, r: () => number) {
  const im = imageCache.get(
    mode === "blitz" ? "foundry-ground" : "island-ground",
  );
  if (!im || mode === "range") return;
  c.save();
  c.globalAlpha = 0.78;
  c.fillStyle = c.createPattern(im, "repeat")!;
  c.fillRect(0, 0, FIELD.w, FIELD.h);
  const litter = imageCache.get("leaf-litter");
  if (litter && (mode === "survival" || mode === "squad")) {
    c.fillStyle = c.createPattern(litter, "repeat")!;
    for (let j = 0; j < 55; j++) {
      const x = r() * FIELD.w,
        y = r() * FIELD.h;
      const rad = 12 + r() * 56;
      c.globalAlpha = 0.32;
      c.beginPath();
      for (let k = 0; k < 14; k++) {
        const a = (k * T) / 14,
          rr = rad * (0.8 + r() * 0.4),
          xx = x + Math.cos(a) * rr,
          yy = y + Math.sin(a) * rr * 0.5;
        k ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}
export function materialKey() {
  return imageCache.size;
}
