type Rect = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };
/** A light, clearance-aware navigation grid. Paths are calculated only when a
 * direct route is obstructed, and reused as a moving formation advances. */
export class FieldNavigation {
  private readonly step = 46;
  private nx: number;
  private ny: number;
  private solid: Uint8Array;
  private paths = new Map<
    number,
    { at: number; gx: number; gy: number; points: Point[] }
  >();
  constructor(w: number, h: number, obstacles: Rect[]) {
    this.nx = Math.ceil(w / this.step);
    this.ny = Math.ceil(h / this.step);
    this.solid = new Uint8Array(this.nx * this.ny);
    for (let y = 0; y < this.ny; y++)
      for (let x = 0; x < this.nx; x++) {
        const px = (x + 0.5) * this.step,
          py = (y + 0.5) * this.step;
        this.solid[y * this.nx + x] = Number(
          px > w - 20 ||
            py > h - 20 ||
            obstacles.some(
              (r) =>
                px > r.x - 21 &&
                px < r.x + r.w + 21 &&
                py > r.y - 21 &&
                py < r.y + r.h + 21,
            ),
        );
      }
  }
  private cell(x: number, y: number) {
    return (
      Math.min(this.ny - 1, Math.max(0, Math.floor(y / this.step))) * this.nx +
      Math.min(this.nx - 1, Math.max(0, Math.floor(x / this.step)))
    );
  }
  private clear(a: Point, b: Point) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 23);
    for (let i = 1; i <= n; i++)
      if (
        this.solid[
          this.cell(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)
        ]
      )
        return false;
    return true;
  }
  steer(id: number, from: Point, goal: Point, t: number): Point {
    if (this.clear(from, goal)) return goal;
    let cached = this.paths.get(id);
    if (
      !cached ||
      t > cached.at ||
      Math.hypot(goal.x - cached.gx, goal.y - cached.gy) > 125
    ) {
      const start = this.cell(from.x, from.y);
      let end = this.cell(goal.x, goal.y);
      if (this.solid[end]) {
        const original = end;
        let best = Infinity;
        for (let j = -3; j <= 3; j++)
          for (let i = -3; i <= 3; i++) {
            const v = original + j * this.nx + i;
            if (v < 0 || v >= this.solid.length || this.solid[v]) continue;
            const dd = Math.hypot(
              ((v % this.nx) + 0.5) * this.step - goal.x,
              (Math.floor(v / this.nx) + 0.5) * this.step - goal.y,
            );
            if (dd < best) {
              best = dd;
              end = v;
            }
          }
      }
      const prev = new Int32Array(this.solid.length).fill(-1),
        q = new Int32Array(this.solid.length);
      let head = 0,
        tail = 1;
      q[0] = start;
      prev[start] = start;
      while (head < tail && prev[end] < 0) {
        const u = q[head++];
        for (const j of [1, -1, this.nx, -this.nx]) {
          const v = u + j;
          if (
            v < 0 ||
            v >= prev.length ||
            prev[v] >= 0 ||
            this.solid[v] ||
            Math.abs((v % this.nx) - (u % this.nx)) > 1
          )
            continue;
          prev[v] = u;
          q[tail++] = v;
        }
      }
      const points: Point[] = [];
      if (prev[end] >= 0)
        for (let u = end; u !== start; u = prev[u])
          points.push({
            x: ((u % this.nx) + 0.5) * this.step,
            y: (Math.floor(u / this.nx) + 0.5) * this.step,
          });
      points.reverse();
      cached = { at: t + 1.4, gx: goal.x, gy: goal.y, points };
      this.paths.set(id, cached);
    }
    while (
      cached.points.length > 1 &&
      Math.hypot(cached.points[0].x - from.x, cached.points[0].y - from.y) < 26
    )
      cached.points.shift();
    return cached.points[0] ?? goal;
  }
}
