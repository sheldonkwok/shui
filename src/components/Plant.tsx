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
  gap?: boolean;
}

const bandBreak = cva([
  cls.bgPaper,
  "relative h-1.5 -mt-1 -mb-0.5 bg-[url(/pixel/pencil-line.png)] bg-repeat-x [image-rendering:pixelated]",
]);
const rowButton = cva([
  notebook.ruled,
  "w-full p-0 bg-transparent flex items-center gap-2.5 text-left cursor-pointer select-none [-webkit-tap-highlight-color:transparent]",
]);
const indoorRow = cva("h-[52px]");
const outdoorRow = cva("pl-[22px]", {
  variants: { species: { true: "h-16", false: "h-[52px]" } },
});
const plantName = cva([notebook.ink, "flex-1 min-w-0 truncate"]);
const outdoorText = cva("flex-1 min-w-0 flex flex-col");
const outdoorName = cva([notebook.ink, "truncate"]);
const speciesLabel = cva([notebook.pencil, "truncate"]);
const lastWatered = cva([notebook.pencil]);

const formatLastWatered = (date: Date | null) => {
  if (!date) return "Never watered";
  return formatCalendarDaysAgo(date);
};

function IndoorRow({ plant, onOpen }: { plant: PlantWithStats; onOpen: () => void }) {
  const ratio = getExpectedDayRatio(plant.daysUntilNextWatering, plant.avgWateringIntervalDays);
  return (
    <button type="button" className={rowButton({ class: indoorRow() })} onClick={onOpen}>
      <ThirstGauge ratio={ratio} />
      <span className={plantName()}>{plant.name}</span>
      <span className={lastWatered()}>{formatLastWatered(plant.lastWatered)}</span>
    </button>
  );
}

function OutdoorRow({ plant, onOpen }: { plant: PlantWithStats; onOpen: () => void }) {
  return (
    <button
      type="button"
      className={rowButton({ class: outdoorRow({ species: Boolean(plant.species) }) })}
      onClick={onOpen}
    >
      <span className={outdoorText()}>
        <span className={outdoorName()}>{plant.name}</span>
        {plant.species && <span className={speciesLabel()}>{plant.species}</span>}
      </span>
    </button>
  );
}

export function Plant({ plant, gap = false }: PlantProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const Row = plant.location === "outdoor" ? OutdoorRow : IndoorRow;

  return (
    <>
      {gap && <li aria-hidden="true" className={bandBreak()} />}
      <li>
        <Row plant={plant} onOpen={() => setIsDialogOpen(true)} />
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
