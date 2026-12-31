import type { PixelSprite } from "./pixel-sprite.ts";

const PALETTE = {
  A: "#5a7fb0",
  G: "#f3f6f8",
  H: "#ffffff",
  S: "#dfe8f1",
  L: "#b9d3ef",
  M: "#a3bfe2",
  W: "#7d9dca",
  D: "#6688b8",
};

const GLASS = [
  ".AAAAAAAAAA.",
  "AHHGGGGGGSSA",
  ".AAAAAAAAAA.",
  "..AGGGGGSA..",
  ".AGGGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGHGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGGSA.",
  ".AGGGGGGSSA.",
  "..AGGGGSSA..",
  "..AAGSSSAA..",
  "....AAAA....",
];

const BRIM = 5;
const FLOOR = 27;
const MIN_DEPTH = 3;
const MAX_DEPTH = FLOOR - BRIM + 1;

const WET: Record<string, string> = { G: "W", H: "M", S: "D" };

function fillTo(depth: number): PixelSprite {
  const surface = FLOOR - depth + 1;
  return {
    palette: PALETTE,
    rows: GLASS.map((row, y) => {
      if (y < surface) return row;
      if (y === surface) return row.replace(/[GHS]/g, "L");
      return row.replace(/[GHS]/g, (key) => WET[key]!);
    }),
  };
}

const VIALS = Array.from({ length: MAX_DEPTH - MIN_DEPTH + 1 }, (_, i) => fillTo(MIN_DEPTH + i));

export function vialAt(ratio: number): PixelSprite {
  return VIALS[Math.round(ratio * (VIALS.length - 1))]!;
}
