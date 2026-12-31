export const DEFAULT_PALETTE = {
  out: "#173f22",
  g0: "#245c2e",
  g1: "#357a39",
  g2: "#4f9a45",
  vein: "#86bf63",
  mint: "#b7d49a",
  vcr: "#d6e4b0",
  cr: "#f2edcc",
  cr2: "#d8d5a6",
  crOut: "#8f8f62",
  stem: "#3f7f3a",
  stemLt: "#6aa851",
  potOut: "#5a2716",
  potDk: "#9a4527",
  pot: "#c4673a",
  potLt: "#df8a55",
  potHi: "#efab78",
  potSpot: "#ad5530",
  soil: "#3b261b",
  soilLt: "#57382a",
  shadow: "rgba(0,0,0,0.13)",
};

type Color = keyof typeof DEFAULT_PALETTE;
type Point = { x: number; y: number };
type Grid = (Color | null)[][];
type Layer = "leaf" | "pot" | "stem" | "soil" | "shadow" | null;

function rng(s: number) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(rand: () => number) {
  const P = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) P[i] = rand();
  const h = (a: number, b: number) => P[(Math.imul(a, 73856093) ^ Math.imul(b, 19349663)) & 1023]!;
  const sm = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      xf = sm(x - xi),
      yf = sm(y - yi);
    const a = h(xi, yi),
      b = h(xi + 1, yi),
      c = h(xi, yi + 1),
      d = h(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

function hash(x: number, y: number, s: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function seg(p: Point, a: Point, b: Point) {
  const vx = b.x - a.x,
    vy = b.y - a.y,
    L = vx * vx + vy * vy;
  let t = ((p.x - a.x) * vx + (p.y - a.y) * vy) / L;
  t = Math.max(0, Math.min(1, t));
  const dx = p.x - a.x - t * vx,
    dy = p.y - a.y - t * vy;
  return { d: Math.hypot(dx, dy), t, cross: vx * (p.y - a.y) - vy * (p.x - a.x) };
}

const D = Math.PI / 180;
const LEAF_SCALE = 0.68;
const LEAF_AT = { x: 0.5, y: 0.35 };
const ROTATION = 166 * D;
const LEAF_CENTER = { x: 0.5, y: 0.49 };
const PETIOLE = { x: 0.505, y: 0.27 };
const MIDRIB_BEND = { x: 0.49, y: 0.62 };
const TIP_ANGLE = 96 * D;
const RIGHT_VEINS = [-66, -44, -21, 2, 25, 48, 71];
const LEFT_VEINS = [121, 143, 165, 187, 209, 231, 250];
const RIM_TOP = 0.78;
const RIM_BOTTOM = 0.83;
const POT_BOTTOM = 0.97;
const RIM_HALF_WIDTH = 0.17;
const BODY_TOP_HALF_WIDTH = 0.15;
const BODY_BOTTOM_HALF_WIDTH = 0.112;
const SOIL = { x: 0.5, y: RIM_TOP, rx: 0.155, ry: 0.024 };

function toLeaf(p: Point): Point {
  const dx = (p.x - LEAF_AT.x) / LEAF_SCALE,
    dy = (p.y - LEAF_AT.y) / LEAF_SCALE;
  const cr = Math.cos(ROTATION),
    sr = Math.sin(ROTATION);
  return { x: 0.5 + cr * dx + sr * dy, y: 0.5 - sr * dx + cr * dy };
}

function toScene(l: Point): Point {
  const dx = l.x - 0.5,
    dy = l.y - 0.5;
  const cr = Math.cos(ROTATION),
    sr = Math.sin(ROTATION);
  return { x: LEAF_AT.x + LEAF_SCALE * (cr * dx - sr * dy), y: LEAF_AT.y + LEAF_SCALE * (sr * dx + cr * dy) };
}

function angleDiff(a: number, b: number) {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

function bladeRadius(th: number) {
  let r = 0.455,
    d = angleDiff(th, -90 * D);
  r -= 0.22 * Math.exp(-((d / 0.2) ** 2));
  d = angleDiff(th, TIP_ANGLE);
  r += 0.035 * Math.exp(-((d / 0.12) ** 2));
  return r + 0.006 * Math.sin(th * 11 + 1);
}

function bladeEdge(a: number, k: number): Point {
  return {
    x: LEAF_CENTER.x + bladeRadius(a) * k * Math.cos(a),
    y: LEAF_CENTER.y + bladeRadius(a) * k * Math.sin(a),
  };
}

function quadratic(a: Point, q: Point, b: Point, t: number): Point {
  return {
    x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * q.x + t * t * b.x,
    y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * q.y + t * t * b.y,
  };
}

function polyline(a: Point, q: Point, b: Point, segments: number) {
  const points: Point[] = [];
  for (let i = 0; i <= segments; i++) points.push(quadratic(a, q, b, i / segments));
  return points;
}

function nearest(p: Point, points: Point[]) {
  const segments = points.length - 1;
  let d = 1e9,
    t = 0,
    cross = 0;
  for (let k = 0; k < segments; k++) {
    const q = seg(p, points[k]!, points[k + 1]!);
    if (q.d < d) {
      d = q.d;
      t = (k + q.t) / segments;
      cross = q.cross;
    }
  }
  return { d, t, cross };
}

const midribTip = () => bladeEdge(TIP_ANGLE, 0.97);
const midribPoint = (t: number) => quadratic(PETIOLE, MIDRIB_BEND, midribTip(), t);

function midribAtY(y: number) {
  const t = (y - PETIOLE.y) / (midribTip().y - PETIOLE.y);
  return midribPoint(Math.max(0.03, Math.min(0.9, t)));
}

function makeVeins() {
  return RIGHT_VEINS.concat(LEFT_VEINS).map((a) => {
    const E = bladeEdge(a * D, 0.98);
    return { O: midribAtY(E.y + 0.13), E };
  });
}

function splitAngles() {
  const angles: number[] = [];
  for (let i = 0; i < RIGHT_VEINS.length; i++) {
    const next = i + 1 < RIGHT_VEINS.length ? RIGHT_VEINS[i + 1]! : 96;
    angles.push((RIGHT_VEINS[i]! + next) / 2);
  }
  for (let i = 0; i < LEFT_VEINS.length; i++) {
    const prev = i === 0 ? 96 : LEFT_VEINS[i - 1]!;
    angles.push((prev + LEFT_VEINS[i]!) / 2);
  }
  return angles;
}

type Slit = { S: Point; P: Point };
type Hole = { x: number; y: number; ux: number; uy: number; a: number; b: number };

function makeCuts(rand: () => number, NL: number) {
  const slits: Slit[] = [];
  const holes: Hole[] = [];
  for (const s of splitAngles()) {
    const S = bladeEdge(s * D, 1.06),
      O = midribAtY(S.y + 0.13);
    let f = 0.55 + 0.12 * rand();
    if (s > 75 && s < 115) f *= 0.8;
    slits.push({ S, P: { x: S.x + f * (O.x - S.x), y: S.y + f * (O.y - S.y) } });
    if (rand() < 0.45) {
      const L = Math.hypot(O.x - S.x, O.y - S.y),
        g = f + 0.16;
      holes.push({
        x: S.x + g * (O.x - S.x),
        y: S.y + g * (O.y - S.y),
        ux: (O.x - S.x) / L,
        uy: (O.y - S.y) / L,
        a: Math.max(0.024, 1.1 / NL),
        b: Math.max(0.012, 0.55 / NL),
      });
    }
  }
  return { slits, holes };
}

function makeScene(N: number, seed: number, refBias: boolean) {
  const rand = rng(seed * 9973 + 1),
    noise = makeNoise(rand),
    NL = N * LEAF_SCALE;
  const { slits, holes } = makeCuts(rand, NL);
  const b1 = refBias ? 2.0 : rand() * 2 * Math.PI - Math.PI;
  const b2 = refBias ? -1.4 : rand() * 2 * Math.PI - Math.PI;
  const stemA = { x: 0.5, y: RIM_TOP - 0.005 };
  const stemB = toScene({ x: 0.505, y: 0.33 });
  const stemQ = { x: 0.47, y: (stemA.y + stemB.y) / 2 + 0.03 };
  return {
    N,
    seed,
    NL,
    noise,
    slits,
    holes,
    veins: makeVeins(),
    midrib: polyline(PETIOLE, MIDRIB_BEND, midribTip(), 40),
    creamAngles: [b1, b2] as const,
    stem: polyline(stemA, stemQ, stemB, 30),
    stemHalfWidth: Math.max(1.6 / N, 0.026),
  };
}

type Scene = ReturnType<typeof makeScene>;
type Pixel = { x: number; y: number; sp: Point };
type Paint = { layer: Layer; color: Color };

function inBlade(scene: Scene, p: Point) {
  const dx = p.x - LEAF_CENTER.x,
    dy = p.y - LEAF_CENTER.y;
  if (!(Math.hypot(dx, dy) <= bladeRadius(Math.atan2(dy, dx)))) return false;

  const hw0 = Math.max(0.022, 0.6 / scene.NL),
    hw1 = Math.max(0.013, 0.5 / scene.NL);
  const inSlit = scene.slits.some((slit) => {
    const q = seg(p, slit.S, slit.P);
    return q.d < hw0 + (hw1 - hw0) * q.t;
  });
  if (inSlit) return false;

  return !scene.holes.some((h) => {
    const ox = p.x - h.x,
      oy = p.y - h.y;
    const u = ox * h.ux + oy * h.uy,
      w = -ox * h.uy + oy * h.ux;
    return (u / h.a) ** 2 + (w / h.b) ** 2 < 1;
  });
}

function isVeined(scene: Scene, p: Point) {
  const mid = nearest(p, scene.midrib);
  if (mid.d < (0.95 - 0.4 * mid.t) / scene.NL) return true;
  return scene.veins.some((vein) => {
    const q = seg(p, vein.O, vein.E);
    return q.d < 0.55 / scene.NL && q.t < 0.94;
  });
}

function leafColor(scene: Scene, { x, y, sp }: Pixel, p: Point): Color {
  const { noise, seed } = scene;
  const [b1, b2] = scene.creamAngles;
  const dx = p.x - LEAF_CENTER.x,
    dy = p.y - LEAF_CENTER.y;
  const ang = Math.atan2(dx, dy),
    rn = Math.hypot(dx, dy) / bladeRadius(Math.atan2(dy, dx));
  const n1 = noise(ang * 5.5 + 3, rn * 1.6),
    n2 = noise(ang * 1.6 + 20, rn * 0.9 + 5);
  const v =
    0.5 * n1 +
    0.5 * n2 +
    0.3 * Math.exp(-((angleDiff(ang, b1) / 0.38) ** 2)) +
    0.16 * Math.exp(-((angleDiff(ang, b2) / 0.3) ** 2)) * rn;
  const thr = 0.64,
    cream = v > thr;

  if (isVeined(scene, p)) return cream ? "vcr" : "vein";
  if (cream) {
    if (hash(x, y, seed + 5) < 0.025) return "g2";
    return v < thr + 0.035 ? "cr2" : "cr";
  }
  if (v > thr - 0.05 && (x + y) & 1) return "mint";
  if (hash(x, y, seed) < 0.035 + 0.25 * Math.max(0, v - 0.45)) return "cr";
  const tone = 0.55 * noise(p.x * 7 + 40, p.y * 7) + 0.45 * (1.2 - sp.y * 1.3 - sp.x * 0.6);
  return tone > 0.62 ? "g2" : tone < 0.4 ? "g0" : "g1";
}

function paintLeaf(scene: Scene, pixel: Pixel): Paint | null {
  const p = toLeaf(pixel.sp);
  return inBlade(scene, p) ? { layer: "leaf", color: leafColor(scene, pixel, p) } : null;
}

function potShade(ux: number, isRim: boolean, odd: number): Color {
  const light = isRim ? "potHi" : "potLt";
  if (ux < -0.62) return light;
  if (ux < -0.45) return odd ? light : "pot";
  if (ux > 0.58) return "potDk";
  if (ux > 0.4) return odd ? "potDk" : "pot";
  return "pot";
}

function paintPot({ N }: Scene, { x, y, sp }: Pixel): Paint | null {
  if (sp.y < RIM_TOP || sp.y > POT_BOTTOM) return null;
  const isRim = sp.y < RIM_BOTTOM;
  const hw = isRim
    ? RIM_HALF_WIDTH
    : BODY_TOP_HALF_WIDTH +
      ((BODY_BOTTOM_HALF_WIDTH - BODY_TOP_HALF_WIDTH) * (sp.y - RIM_BOTTOM)) / (POT_BOTTOM - RIM_BOTTOM);
  const ux = (sp.x - 0.5) / hw;
  if (Math.abs(ux) > 1) return null;
  if (!isRim && sp.y < RIM_BOTTOM + 1.2 / N) return { layer: "pot", color: "potDk" };
  const shade = potShade(ux, isRim, (x + y) & 1);
  const spotted = shade === "pot" && hash(x, y, 77) < 0.06;
  return { layer: "pot", color: spotted ? "potSpot" : shade };
}

function paintStem(scene: Scene, { sp }: Pixel): Paint | null {
  const q = nearest(sp, scene.stem);
  if (!(q.d < scene.stemHalfWidth)) return null;
  return { layer: "stem", color: q.cross > 0 ? "stemLt" : "stem" };
}

function paintSoil(_scene: Scene, { x, y, sp }: Pixel): Paint | null {
  const ex = (sp.x - SOIL.x) / SOIL.rx,
    ey = (sp.y - SOIL.y) / SOIL.ry;
  if (!(sp.y < RIM_TOP && ex * ex + ey * ey <= 1)) return null;
  return { layer: "soil", color: hash(x, y, 31) < 0.18 ? "soilLt" : "soil" };
}

function paintShadow(_scene: Scene, { sp }: Pixel): Paint | null {
  const gx = (sp.x - 0.5) / 0.18,
    gy = (sp.y - (POT_BOTTOM + 0.012)) / 0.02;
  return gx * gx + gy * gy <= 1 ? { layer: "shadow", color: "shadow" } : null;
}

const PAINTERS = [paintLeaf, paintPot, paintStem, paintSoil, paintShadow];

function paintPixel(scene: Scene, pixel: Pixel) {
  for (const paint of PAINTERS) {
    const result = paint(scene, pixel);
    if (result) return result;
  }
  return null;
}

function isEdge(layer: Layer, neighbor: Layer | undefined) {
  if (layer === "leaf") return neighbor !== "leaf";
  if (layer === "stem") return neighbor !== "stem" && neighbor !== "leaf";
  if (layer === "pot") return neighbor !== "pot";
  if (layer === "soil") return neighbor !== "soil" && neighbor !== "stem" && neighbor !== "pot";
  return false;
}

function outlineColor(layer: Layer, fill: Color | null | undefined): Color {
  if (layer === "leaf") return fill === "cr" || fill === "cr2" || fill === "vcr" ? "crOut" : "out";
  return layer === "stem" ? "out" : "potOut";
}

function outline(grid: Grid, layers: Layer[][]): Grid {
  const at = (x: number, y: number) => layers[y]?.[x] ?? null;
  return grid.map((row, y) =>
    row.map((fill, x) => {
      const layer = at(x, y);
      if (!layer || layer === "shadow") return fill;
      const neighbors = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      return neighbors.some((n) => isEdge(layer, n)) ? outlineColor(layer, fill) : fill;
    }),
  );
}

export function buildScene(N: number, seed: number, refBias: boolean): Grid {
  const scene = makeScene(N, seed, refBias);
  const layers: Layer[][] = [],
    grid: Grid = [];
  for (let y = 0; y < N; y++) {
    const layerRow: Layer[] = [],
      row: (Color | null)[] = [];
    layers.push(layerRow);
    grid.push(row);
    for (let x = 0; x < N; x++) {
      const painted = paintPixel(scene, { x, y, sp: { x: (x + 0.5) / N, y: (y + 0.5) / N } });
      layerRow[x] = painted?.layer ?? null;
      row[x] = painted?.color ?? null;
    }
  }
  return outline(grid, layers);
}

interface DrawOptions {
  size?: number;
  seed?: number;
  matchReference?: boolean;
  palette?: Partial<Record<Color, string>>;
  grid?: boolean;
}

export function draw(canvas: HTMLCanvasElement, opts: DrawOptions = {}) {
  const N = opts.size || 64;
  const seed = opts.seed ?? 7;
  const ref = opts.matchReference ?? opts.seed == null;
  const pal = { ...DEFAULT_PALETTE, ...opts.palette };
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const g = buildScene(N, seed, ref),
    S = canvas.width / N;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const c = g[y]![x];
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(Math.floor(x * S), Math.floor(y * S), Math.ceil(S), Math.ceil(S));
    }
  if (opts.grid) {
    ctx.strokeStyle = "rgba(128,128,128,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const k = Math.round(i * S) + 0.5;
      ctx.moveTo(k, 0);
      ctx.lineTo(k, canvas.height);
      ctx.moveTo(0, k);
      ctx.lineTo(canvas.width, k);
    }
    ctx.stroke();
  }
  return canvas;
}
