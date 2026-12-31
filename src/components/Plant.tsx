"use client";

import { cva } from "class-variance-authority";
import { useState } from "react";
import { notebook } from "../styles/notebook.ts";
import { cls } from "../styles/palette.ts";
import type { PlantWithStats } from "../types.ts";
import { formatCalendarDaysAgo } from "../utils.ts";
import { getExpectedDayRatio } from "../water-utils.ts";
import { PlantActionsDialog } from "./PlantActionsDialog";
import { ThirstGauge } from "./ThirstGauge.tsx";

interface PlantProps {
  plant: PlantWithStats;
  /** Renders a dotted pencil line before the row — marks a thirst-band change. */
  gap?: boolean;
}

// A dotted pencil line across the page marks a thirst-band change.
const gapSpacer = cva("h-[23px] flex items-center pl-11 pr-[22px]");
const gapLine = cva([cls.borderPencilLine, "flex-1 border-0 border-t-2 border-dotted"]);
const plantItem = cva("flex items-center gap-3.5 h-[46px] pl-[30px] pr-5");
const plantName = cva([
  notebook.ink,
  "flex-1 min-w-0 bg-transparent border-none pt-1 px-0 pb-0 text-left text-xl leading-[1.1] truncate select-none cursor-pointer focus:outline-none active:bg-transparent [-webkit-tap-highlight-color:transparent]",
]);
const speciesLabel = cva([cls.textMuted, "text-[13px] italic truncate max-w-[45%] select-none"]);
const lastWatered = cva([
  notebook.pencil,
  "bg-transparent border-none p-0 text-left text-xl flex items-center cursor-pointer select-none focus:outline-none active:bg-transparent [-webkit-tap-highlight-color:transparent]",
]);

const formatLastWatered = (date: Date | null) => {
  if (!date) return "Never watered";
  return formatCalendarDaysAgo(date);
};

export function Plant({ plant, gap = false }: PlantProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const ratio = getExpectedDayRatio(plant.daysUntilNextWatering, plant.avgWateringIntervalDays);
  const outdoor = plant.location === "outdoor";

  return (
    <>
      {gap && (
        <li aria-hidden="true" className={gapSpacer()}>
          <div className={gapLine()} />
        </li>
      )}
      <li className={plantItem()}>
        {/* Outdoor plants share the garden's irrigation gauge; keep the column so names align. */}
        <ThirstGauge ratio={ratio} hidden={outdoor} />
        <button type="button" className={plantName()} onClick={() => setIsDialogOpen(true)}>
          {plant.name}
        </button>
        {outdoor ? (
          plant.species && <span className={speciesLabel()}>{plant.species}</span>
        ) : (
          <button type="button" className={lastWatered()} onClick={() => setIsDialogOpen(true)}>
            {formatLastWatered(plant.lastWatered)}
          </button>
        )}
        <PlantActionsDialog
          plantId={plant.id}
          plantName={plant.name}
          species={plant.species}
          location={plant.location}
          lastWatered={plant.lastWatered}
          lastFertilized={plant.lastFertilized}
          lastRepotted={plant.lastRepotted}
          avgWateringIntervalDays={plant.avgWateringIntervalDays}
          delayDaysRemaining={plant.delayDaysRemaining}
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
        />
      </li>
    </>
  );
}
