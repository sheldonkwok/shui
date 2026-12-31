"use client";

import { cva } from "class-variance-authority";
import type { PlantLocation } from "../types.ts";
import { HOSE_COIL, WATERING_CAN } from "./location-sprites.ts";
import { PixelIcon } from "./PixelIcon.tsx";
import type { PixelSprite } from "./pixel-sprite.ts";

const button = cva(
  "absolute top-[18px] left-7 z-[3] p-1.5 bg-transparent border-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0",
);

const VIEWS = {
  indoor: { sprite: WATERING_CAN, label: "House plants, switch to the garden", next: "outdoor" },
  outdoor: { sprite: HOSE_COIL, label: "Garden, switch to house plants", next: "indoor" },
} as const satisfies Record<PlantLocation, { sprite: PixelSprite; label: string; next: PlantLocation }>;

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
