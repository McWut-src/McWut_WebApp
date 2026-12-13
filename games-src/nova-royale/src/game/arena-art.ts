import { FIELD, BAY, DISTRICTS } from "./expedition";
import type { WeaponId } from "./data";
import { WEAPON_FEEL, type Playlist } from "./operations";

import { castStructureShadow, detailGround, materialKey } from "./scene-props";
type Ctx = CanvasRenderingContext2D;
type Wall = { x: number; y: number; w: number; h: number };
const TAU = Math.PI * 2;
const jpgSeed = (s: number) => () => {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296;
};
function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function poly(
  c: Ctx,
  points: number[][],
  fill: string | CanvasGradient,
  stroke?: string,
) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1;
    c.stroke();
  }
}
function ellipse(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, TAU);
  c.fill();
}
function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | CanvasGradient,
) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function stencil(
  c: Ctx,
  t: string,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  c.save();
  c.font = `800 ${size}px 'Barlow Condensed', sans-serif`;
  c.fillStyle = color;
  c.textAlign = "center";
  c.fillText(t, x, y);
  c.restore();
}
function tape(c: Ctx, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  box(c, x, y, w, h, "#a18f4c");
  c.fillStyle = "#373a32";
  for (let i = -h; i < w + h; i += 14)
    poly(
      c,
      [
        [x + i, y],
        [x + i + 7, y],
        [x + i + 7 + h, y + h],
        [x + i + h, y + h],
      ],
      "#30362c",
    );
  c.restore();
}
function voidr(c: Ctx, x: number, y: number, w: number, h: number) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#0c1619");
  g.addColorStop(1, "#3a4342");
  box(c, x, y, w, h, g);
  for (let i = 4; i < w; i += 5) {
    box(c, x + i, y + 2, 2, h - 4, "#58615c");
    box(c, x + i + 2, y + 2, 1, h - 3, "#151e1a");
  }
  c.strokeStyle = "#798277";
  c.lineWidth = 1;
  c.strokeRect(x, y, w, h);
}
function texture(base: number[], seed: number) {
  const canvas = surface(256, 256),
    c = canvas.getContext("2d")!,
    im = c.createImageData(256, 256),
    r = jpgSeed(seed);
  const fields = [4, 8, 16, 32, 64].map((n) => ({
    n,
    a: Array.from({ length: n * n }, () => r()),
  }));
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      let v = 0;
      fields.forEach(({ n, a }, k) => {
        const px = (x * n) / 256,
          py = (y * n) / 256,
          ix = Math.floor(px),
          iy = Math.floor(py),
          fx = px - ix,
          fy = py - iy;
        const v0 = a[iy * n + ix] * (1 - fx) + a[iy * n + ((ix + 1) % n)] * fx;
        const v1 =
          a[((iy + 1) % n) * n + ix] * (1 - fx) +
          a[((iy + 1) % n) * n + ((ix + 1) % n)] * fx;
        v += ((v0 * (1 - fy) + v1 * fy - 0.5) * 36) / (k + 1);
      });
      v += (r() - 0.5) * 16;
      const i = 4 * (256 * y + x);
      for (let k = 0; k < 3; k++) im.data[i + k] = base[k] + v;
      im.data[i + 3] = 255;
    }
  c.putImageData(im, 0, 0);
  return canvas;
}
function palm(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  rot: number,
  r: () => number,
) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(rot);
  ellipse(c, 12, 13, 32, 13, "#10180930");
  for (let f = 0; f < 9; f++) {
    c.save();
    c.rotate((f * TAU) / 9 + r() * 0.26);
    const l = 20 + r() * 25;
    c.strokeStyle = "#4a5b35";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(l * 0.65, -5, l, 2);
    c.stroke();
    for (let j = 0; j < 11; j++) {
      const xx = (j * l) / 12,
        v = Math.sin(((j + 1) * Math.PI) / 13) * 9 + 1;
      poly(
        c,
        [
          [xx, 0],
          [xx + v * 0.65, -v],
          [xx + v * 0.35, -v * 0.12],
        ],
        f % 2 ? "#445a33" : "#52663b",
      );
      poly(
        c,
        [
          [xx, 1],
          [xx + v * 0.72, v * 0.9],
          [xx + v * 0.4, 1],
        ],
        f % 2 ? "#344c2b" : "#3a512e",
      );
    }
    c.restore();
  }
  c.restore();
}
const caches = new Map<string, HTMLCanvasElement>();
export function arenaSurface(
  mode: Playlist,
  walls: Wall[],
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const key = mode + materialKey();
  if (caches.has(key)) return caches.get(key)!;
  const dimensions = mode === "range" ? BAY : FIELD;
  const W = dimensions.w,
    H = dimensions.h,
    resolution = mode === "range" ? 1 : 0.7,
    canvas = surface(Math.round(W * resolution), Math.round(H * resolution)),
    c = canvas.getContext("2d");
  if (!c) return null;
  c.scale(resolution, resolution);
  const r = jpgSeed(mode === "range" ? 58 : mode === "blitz" ? 729 : 19);
  const green = mode === "survival" || mode === "squad",
    range = mode === "range";
  const base = texture(
      green ? [69, 78, 56] : range ? [53, 66, 72] : [103, 79, 58],
      943,
    ),
    stone = texture(
      range ? [66, 80, 85] : green ? [96, 105, 91] : [111, 99, 81],
      819,
    );
  c.fillStyle = c.createPattern(base, "repeat")!;
  c.fillRect(0, 0, W, H);
  detailGround(c, mode, r);
  // Earth berms, aggregate and worn outer service roads.
  for (let i = 0; i < 230; i++) {
    const x = r() * W,
      y = r() * H,
      rad = 30 + r() * 110;
    let g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, green ? "#233a2438" : range ? "#273e4d2c" : "#59412d44");
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  if (!range) {
    c.save();
    c.lineWidth = 94;
    c.strokeStyle = green ? "#8c877460" : "#b0946e55";
    c.beginPath();
    c.moveTo(-30, 350);
    c.bezierCurveTo(550, 300, 920, 1200, 2300, 1060);
    c.stroke();
    c.lineWidth = 3;
    c.setLineDash([7, 7]);
    c.strokeStyle = "#232b253d";
    for (const d of [-19, 19]) {
      c.beginPath();
      c.moveTo(-30, 350 + d);
      c.bezierCurveTo(550, 300 + d, 920, 1200 + d, 2300, 1060 + d);
      c.stroke();
    }
    c.restore();
  }
  // Concrete pads and steel seams are baked once, never rebuilt each frame.
  const pads = range
    ? [[100, 80, 2000, 1240]]
    : [
        [842, 333, 515, 730],
        [365, 225, 420, 220],
        [1400, 224, 440, 215],
        [355, 870, 420, 270],
        [1420, 885, 447, 250],
        [270, 615, 480, 176],
        [1450, 616, 478, 176],
      ];
  if (!range) {
    for (const pad of pads) {
      pad[0] *= 2;
      pad[1] *= 2;
      pad[2] *= 1.3;
      pad[3] *= 1.3;
    }
    for (const d of DISTRICTS) pads.push([d.x - 170, d.y - 145, 340, 270]);
    // Service roads join every foreland district to the central compound.
    c.save();
    for (const d of DISTRICTS) {
      c.beginPath();
      c.moveTo(W / 2, H / 2);
      c.quadraticCurveTo(d.x * 0.55 + W * 0.22, d.y + 125, d.x, d.y);
      c.lineWidth = 78;
      c.strokeStyle = green ? "#9a98714a" : "#c9a27c3b";
      c.stroke();
      c.lineWidth = 2;
      c.strokeStyle = "#dedac33f";
      c.setLineDash([18, 23]);
      c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  }
  for (const [x, y, w, h] of pads) {
    c.save();
    c.beginPath();
    c.moveTo(x + 18, y);
    c.lineTo(x + w - 22, y);
    c.lineTo(x + w, y + 22);
    c.lineTo(x + w, y + h - 22);
    c.lineTo(x + w - 22, y + h);
    c.lineTo(x + 18, y + h);
    c.lineTo(x, y + h - 18);
    c.lineTo(x, y + 18);
    c.closePath();
    c.fillStyle = c.createPattern(stone, "repeat")!;
    c.fill();
    c.strokeStyle = "#39463c";
    c.lineWidth = 5;
    c.stroke();
    c.clip();
    for (let i = x; i < x + w; i += 96) {
      box(c, i, y, 1, h, "#29362d65");
      box(c, i + 1, y, 1, h, "#bdc4ab44");
    }
    for (let i = y; i < y + h; i += 96) {
      box(c, x, i, w, 1, "#39453a77");
      box(c, x, i + 1, w, 1, "#c4c9ad3b");
    }
    c.strokeStyle = range ? "#a6c5c771" : "#ded8ad66";
    c.lineWidth = 3;
    c.strokeRect(x + 12, y + 12, w - 24, h - 24);
    c.setLineDash([18, 13]);
    c.strokeStyle = "#d6c67266";
    c.strokeRect(x + 19, y + 19, w - 38, h - 38);
    c.setLineDash([]);
    voidr(c, x + 30, y + h - 36, 42, 14);
    voidr(c, x + w - 73, y + 26, 42, 14);
    for (let j = 0; j < 13; j++) {
      const cx = x + r() * w,
        cy = y + r() * h;
      c.beginPath();
      c.moveTo(cx, cy);
      let xx = cx,
        yy = cy;
      for (let z = 0; z < 4; z++) {
        xx += (r() - 0.5) * 30;
        yy += r() * 10;
        c.lineTo(xx, yy);
      }
      c.strokeStyle = "#303b2f55";
      c.lineWidth = 0.8;
      c.stroke();
    }
    c.restore();
  }
  // Readable sector markings and depth cues at the landing platform.
  if (!range) {
    for (const d of DISTRICTS) {
      stencil(c, d.code, d.x, d.y + 7, 92, "#dae2c155");
      stencil(c, d.name.toUpperCase(), d.x, d.y + 38, 20, "#e2edd4a2");
      tape(c, d.x - 45, d.y + 52, 90, 4);
    }
    c.save();
    c.translate(1100, 700);
    for (let j = 0; j < 2; j++) {
      const rad = 129 + j * 6;
      c.beginPath();
      c.arc(1100, 700, rad, 0, TAU);
      c.strokeStyle = "#e1dfbd6b";
      c.lineWidth = j ? 1.3 : 5;
      c.stroke();
    }
    stencil(c, mode === "blitz" ? "B7" : "09", 1100, 731, 102, "#d5d9bd77");
    stencil(
      c,
      mode === "blitz" ? "FOUNDRY / REACTOR BAY" : "NOVA  //  LANDING ZONE",
      1100,
      766,
      12,
      "#dfe7ce99",
    );
    for (const [x, y] of [
      [556, 367],
      [1660, 369],
      [570, 1031],
      [1672, 1032],
    ]) {
      stencil(c, "RESTRICTED", x, y, 15, "#d8dfbea1");
      tape(c, x - 36, y + 9, 72, 4);
    }
    c.restore();
  } else {
    for (let j = 0; j < 5; j++) {
      const x = 780 + j * 155;
      c.strokeStyle = "#becad384";
      c.lineWidth = 3;
      c.setLineDash([16, 10]);
      c.beginPath();
      c.moveTo(x, 370);
      c.lineTo(x, 990);
      c.stroke();
      c.setLineDash([]);
      stencil(c, `0${j + 1}`, x + 72, 506, 54, "#c1d2d44f");
      voidr(c, x + 22, 526, 100, 16);
    }
    box(c, 800, 835, 725, 5, "#96cdd0aa");
    stencil(c, "SIMULATION BAY   /   03", 1100, 910, 38, "#bed8d85f");
    stencil(c, "LIVE FIRE   /   AUTHORIZED", 1100, 941, 12, "#92d6d3aa");
  }
  // Fasteners, weathering, gravel, drain channels and flora.
  for (let i = 0; i < 6600; i++) {
    const x = r() * W,
      y = r() * H;
    c.fillStyle = i % 3 ? "#f5f8dd12" : "#121b1538";
    c.fillRect(x, y, 0.5 + r() * 3, 0.5 + r() * 1.5);
  }
  for (let i = 0; i < 190; i++) {
    const x = r() * W,
      y = r() * H;
    if (
      range ||
      pads.some(
        ([a, b, w, h]) =>
          x > a - 4 && x < a + w + 4 && y > b - 4 && y < b + h + 4,
      )
    )
      continue;
    const s = 2 + r() * 7;
    ellipse(c, x + 1.4, y + 2, s, s * 0.6, "#111a1555");
    poly(
      c,
      [
        [x - s, y],
        [x - s * 0.6, y - s * 0.55],
        [x + s * 0.45, y - s * 0.65],
        [x + s, y + s * 0.2],
        [x + s * 0.24, y + s * 0.55],
      ],
      green ? "#66705b" : "#9c8267",
    );
    poly(
      c,
      [
        [x - s * 0.6, y - s * 0.55],
        [x + s * 0.45, y - s * 0.65],
        [x + s, y + s * 0.2],
        [x, y - 0.4],
      ],
      green ? "#8c9681" : "#bba68a",
    );
  }
  if (green) {
    for (let i = 0; i < 3200; i++) {
      const x = r() * W,
        y = r() * H;
      if (
        pads.some(
          ([a, b, w, h]) =>
            x > a - 4 && x < a + w + 4 && y > b - 4 && y < b + h + 4,
        )
      )
        continue;
      for (let j = 0; j < 4; j++) {
        const s = 3 + r() * 7;
        poly(
          c,
          [
            [x + j, y],
            [x + j + r() * 6 - 4, y - s],
            [x + j + 1, y],
          ],
          i % 3 ? "#435039" : "#7b865c",
        );
      }
    }
    for (let i = 0; i < 205; i++) {
      const x = r() * W,
        y = r() * H;
      if (x > 190 && x < W - 180 && y > 140 && y < H - 140 && i % 7) continue;
      palm(c, x, y, 0.6 + r() * 0.8, r() * TAU, r);
    }
  }
  // Low steel conduit and connectors, hugging the decorative outside edge.
  for (const yy of [88, 1310]) {
    for (let j = 0; j < 2; j++) {
      box(c, 255, yy + j * 9, 1670, 6, "#29332d");
      box(c, 255, yy + j * 9, 1670, 2, "#7c8472");
      for (let x = 260; x < 1900; x += 110)
        box(c, x, yy + j * 9 - 2, 4, 10, "#424a3c");
    }
  }
  walls.forEach((w, i) => castStructureShadow(c, w, i));
  // Directional ambient light through a broken canopy.
  const sun = c.createLinearGradient(0, 0, W * 0.75, H);
  sun.addColorStop(0, green ? "#f0e4a51c" : range ? "#a2d9fc15" : "#ffbc731c");
  sun.addColorStop(0.55, "#0d1d1b05");
  sun.addColorStop(1, "#0b151b35");
  c.fillStyle = sun;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 22; i++) {
    const x = r() * W,
      y = r() * H,
      rad = r() * 105 + 35;
    const sh = c.createRadialGradient(x, y, 0, x, y, rad);
    sh.addColorStop(0, "#13201f23");
    sh.addColorStop(1, "transparent");
    c.fillStyle = sh;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  if (caches.size >= 2) caches.delete(caches.keys().next().value!);
  caches.set(key, canvas);
  return canvas;
}

export interface Model {
  id: number;
  angle: number;
  color: string;
  vx: number;
  vy: number;
  weapon: WeaponId;
  shotAt: number;
  hitFlash: number;
  reloadEnd: number;
  reloadStart: number;
}
export function drawOperative(c: Ctx, e: Model, t: number, training = false) {
  c.save();
  if (training) {
    c.translate(0, -3);
    c.fillStyle = "#68e4ef1c";
    c.fillRect(-14, -19, 28, 39);
    voidr(c, -16, 13, 32, 7);
    poly(
      c,
      [
        [-12, -13],
        [-8, -20],
        [8, -20],
        [12, -13],
        [10, 7],
        [5, 13],
        [-6, 13],
        [-11, 7],
      ],
      t < e.hitFlash ? "#fff7c3" : "#34585e",
      "#a5e2e4",
    );
    for (let r = 1; r < 12; r += 3) {
      c.beginPath();
      c.arc(0, -3, r, 0, TAU);
      c.lineWidth = 1.6;
      c.strokeStyle = r % 2 ? "#a4f0ed" : "#42828b";
      c.stroke();
    }
    box(c, -7, 9, 14, 2, "#9ee6df");
    c.restore();
    return;
  }
  c.rotate(e.angle);
  const velocity = Math.min(1, Math.hypot(e.vx, e.vy) / 195),
    walk = Math.sin(t * 15 + e.id) * 4 * velocity;
  ellipse(c, -2, 3, 17, 15, "#09100c66");
  for (const side of [-1, 1]) {
    const fx = -5 + walk * side;
    poly(
      c,
      [
        [fx - 9, side * 5],
        [fx - 8, side * 11],
        [fx + 2, side * 11],
        [fx + 6, side * 8],
        [fx + 3, side * 4],
      ],
      "#212923",
      "#101813",
    );
    box(c, fx - 7, side * 9, 6, 2, "#576050");
  }
  // Backpack and segmented armored shoulders.
  poly(
    c,
    [
      [-17, -8],
      [-12, -12],
      [-8, -10],
      [-7, 10],
      [-13, 12],
      [-17, 7],
    ],
    "#394137",
    "#182019",
  );
  box(c, -16, -6, 2, 12, "#68735f");
  for (let j = -4; j < 7; j += 4) box(c, -15, j, 5, 1, "#1c251b");
  poly(
    c,
    [
      [-13, -9],
      [-7, -15],
      [4, -14],
      [11, -7],
      [11, 9],
      [3, 15],
      [-7, 14],
      [-13, 9],
    ],
    "#485149",
    "#111c15",
  );
  for (const side of [-1, 1]) {
    const sy = side * 12;
    poly(
      c,
      [
        [-9, sy - 4],
        [-3, sy - 7],
        [5, sy - 5],
        [9, sy - 1],
        [7, sy + 4],
        [-4, sy + 5],
        [-9, sy + 2],
      ],
      "#58665a",
      "#182218",
    );
    poly(
      c,
      [
        [-7, sy - 3],
        [-1, sy - 5],
        [5, sy - 3],
        [4, sy - 1],
        [-6, sy + 1],
      ],
      "#889480",
    );
    box(c, -3, sy + 1, 7, 2, e.color);
    ellipse(c, 3, sy - 2, 1.3, 1.3, "#adbaa4");
  }
  // Shot recoil moves the receiver back into the shoulder, then it recovers.
  const shotAge = Math.max(0, t - e.shotAt),
    kick = Math.exp(-shotAge * 28) * WEAPON_FEEL[e.weapon].kick * 0.43;
  const reloading = t < e.reloadEnd,
    cycle = reloading
      ? Math.sin(
          (Math.PI * (t - e.reloadStart)) /
            Math.max(0.01, e.reloadEnd - e.reloadStart),
        )
      : 0;
  c.save();
  c.translate(-kick, 1.2);
  c.rotate(cycle * 0.45);
  const gun =
    e.weapon === "pistol"
      ? 20
      : e.weapon === "rail"
        ? 42
        : e.weapon === "rpg"
          ? 36
          : e.weapon === "shotgun"
            ? 33
            : 29;
  poly(
    c,
    [
      [0, -12],
      [9, -13],
      [16, -7],
      [19, 1],
      [15, 4],
      [11, -2],
      [6, -6],
    ],
    "#4b5648",
    "#1f2b20",
  );
  ellipse(c, 17, 1, 4, 3.5, "#1e2920");
  poly(
    c,
    [
      [4, 12],
      [13, 13],
      [16, 9],
      [17, 5],
      [12, 3],
      [10, 7],
      [3, 7],
    ],
    "#505e4e",
    "#1b251a",
  );
  box(c, 4, 0, gun - 4, 7, "#121a15");
  box(c, 7, -1, gun - 10, 4, "#768378");
  box(c, 7, 0, gun - 9, 1, "#abb5a2");
  box(c, gun - 2, 1, 9, 3, "#353b35");
  box(c, gun + 4, 0, 5, 5, "#202a22");
  box(c, gun + 7, 1, 2, 2, "#899583");
  if (e.weapon === "rpg") {
    ellipse(c, 26, 1, 16, 6, "#60654d");
    box(c, 23, -5, 4, 12, "#3b4334");
    box(c, 36, -3, 6, 9, "#48533e");
  } else {
    for (let j = 15; j < gun - 3; j += 3) box(c, j, -0.5, 1, 3, "#2a342a");
    box(c, 9, -2, 5, 4, "#313b32");
    box(c, 10, -2, 3, 1, e.color);
  }
  box(c, 11, 5, 5, 4, "#2c362c");
  ellipse(c, 14, 7, 3.8, 3, "#283429");
  if (shotAge < 0.065) {
    const k = 1 - shotAge / 0.065,
      f = WEAPON_FEEL[e.weapon].flash * k;
    const x = gun + 8,
      y = 2.7;
    c.globalCompositeOperation = "lighter";
    const glow = c.createRadialGradient(x, y, 0, x, y, Math.max(1, f * 1.8));
    glow.addColorStop(0, "#fff2b8b3");
    glow.addColorStop(1, "#fca04500");
    c.fillStyle = glow;
    c.fillRect(x - f * 1.8, y - f * 1.8, f * 3.6, f * 3.6);
    poly(
      c,
      [
        [x, y - 2],
        [x + f * 0.37, y - f * 0.17],
        [x + f * 0.25, y - 2],
        [x + f, y],
        [x + f * 0.3, y + 3],
        [x + f * 0.18, y + f * 0.18],
        [x + 2, y + 2],
      ],
      e.weapon === "rail" ? "#df9dff" : "#ffa94d",
    );
    poly(
      c,
      [
        [x, y - 1.8],
        [x + f * 0.75, y],
        [x, y + 2],
      ],
      "#fffde9",
    );
    c.globalCompositeOperation = "source-over";
  }
  c.restore();
  // Helmet: bevels, brow, visor, side comms, top ventilation.
  poly(
    c,
    [
      [-10, -6],
      [-5, -10],
      [3, -9],
      [8, -5],
      [9, 4],
      [4, 9],
      [-5, 9],
      [-11, 3],
    ],
    t < e.hitFlash ? "#d9e5cc" : "#354037",
    "#172219",
  );
  poly(
    c,
    [
      [-9, -5],
      [-4, -9],
      [2, -8],
      [6, -5],
      [3, -3],
      [-6, 0],
    ],
    "#899382",
  );
  poly(
    c,
    [
      [-6, 0],
      [3, -3],
      [7, -2],
      [8, 3],
      [3, 6],
      [-7, 5],
    ],
    "#5b685b",
  );
  poly(
    c,
    [
      [5, -7],
      [9, -4],
      [10, 3],
      [6, 7],
      [6, 4],
      [7, 1],
      [6, -3],
    ],
    "#101c19",
  );
  poly(
    c,
    [
      [7, -5],
      [9, -3],
      [9, 2],
      [7, 5],
      [8, 1],
    ],
    e.color,
  );
  box(c, -4, -9, 3, 3, "#a2ac99");
  box(c, -9, 5, 6, 2, "#1b261b");
  box(c, -9, -2, 3, 5, "#4b5949");
  c.restore();
}
let smoke: HTMLCanvasElement | null = null;
export function smokeCloud() {
  if (smoke) return smoke;
  smoke = surface(128, 128);
  const c = smoke.getContext("2d")!,
    r = jpgSeed(849);
  for (let i = 0; i < 17; i++) {
    const a = r() * TAU,
      rr = r() * 23,
      x = 64 + Math.cos(a) * rr,
      y = 64 + Math.sin(a) * rr,
      s = 19 + r() * 20;
    const g = c.createRadialGradient(x - 3, y - 4, 0, x, y, s);
    g.addColorStop(0, "#adb0a989");
    g.addColorStop(0.45, "#747a735f");
    g.addColorStop(1, "#555b5500");
    c.fillStyle = g;
    c.fillRect(x - s, y - s, s * 2, s * 2);
  }
  return smoke;
}
