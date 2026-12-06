"use client";

import { cva } from "class-variance-authority";
import type { PlantLocation } from "../types.ts";
import { HOSE_COIL, type PixelSprite, WATERING_CAN } from "./location-sprites.ts";

// Mirrors the sprout button on the dirt strip's right edge: top = panel top (52px) + dirt height (10px) - button height (32px).
const button = cva(
  "absolute top-[30px] left-[34px] z-[11] w-8 h-8 p-0 bg-transparent border-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0",
);
const sprite = cva("block w-8 h-8");

// The icon shows the current view: a watering can for house plants, a hose for the garden.
const VIEWS = {
  indoor: { sprite: WATERING_CAN, label: "House plants, switch to the garden", next: "outdoor" },
  outdoor: { sprite: HOSE_COIL, label: "Garden, switch to house plants", next: "indoor" },
} as const satisfies Record<PlantLocation, { sprite: PixelSprite; label: string; next: PlantLocation }>;

/** Collapses each row into runs of one colour so a sprite draws with a few hundred rects, not 1,024. */
function toRuns({ palette, rows }: PixelSprite) {
  const runs: { x: number; y: number; w: number; fill: string }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x]!;
      let w = 1;
      while (row[x + w] === key) w++;
      const fill = palette[key];
      if (fill) runs.push({ x, y, w, fill });
      x += w;
    }
  });
  return runs;
}

const RUNS = new Map<PixelSprite, ReturnType<typeof toRuns>>(
  [WATERING_CAN, HOSE_COIL].map((s) => [s, toRuns(s)]),
);

function PixelIcon({ sprite: s }: { sprite: PixelSprite }) {
  const size = s.rows.length;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={sprite()}
    >
      {RUNS.get(s)!.map(({ x, y, w, fill }) => (
        <rect key={`${x},${y}`} x={x} y={y} width={w} height={1} fill={fill} />
      ))}
    </svg>
  );
}

interface LocationToggleProps {
  value: PlantLocation;
  onChange: (value: PlantLocation) => void;
}

export function LocationToggle({ value, onChange }: LocationToggleProps) {
  const view = VIEWS[value];
  return (
    <button
      type="button"
      aria-label={view.label}
      title={view.label}
      onClick={() => onChange(view.next)}
      className={button()}
    >
      <PixelIcon sprite={view.sprite} />
    </button>
  );
}
