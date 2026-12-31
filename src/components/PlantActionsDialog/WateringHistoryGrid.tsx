"use client";

import { cva } from "class-variance-authority";
import { useMemo } from "react";
import { frames } from "../../styles/notebook.ts";
import type { WateringEntry } from "../../types.ts";
import { formatWateringDay } from "../../utils.ts";

const WEEKS = 6;
const DAYS_PER_WEEK = 7;
const DAY_MS = 1000 * 60 * 60 * 24;

const note = cva([
  frames.note,
  "flex box-border flex-col size-[94px] pt-2.5 pl-[3px] min-[480px]:size-[122px] min-[480px]:gap-px min-[480px]:pt-[15px] min-[480px]:pl-[7px]",
]);
const weekRow = cva("flex flex-row items-center min-[480px]:gap-px");
const dayCell = cva(
  [
    "size-3 min-[480px]:size-3.5 p-0 border-none bg-transparent bg-no-repeat [image-rendering:pixelated]",
    "bg-[url(/pixel/day-squares-small.png)] min-[480px]:bg-[url(/pixel/day-squares-large.png)]",
  ],
  {
    variants: {
      day: {
        empty: "[background-position-y:0%]",
        watered: "[background-position-y:50%] cursor-pointer hover:brightness-90",
        fertilized: "[background-position-y:100%] cursor-pointer hover:brightness-90",
      },
    },
  },
);
const DRAWINGS = 6;

function pickDrawing(week: number, day: number) {
  const drawing = (week * 3 + Math.floor(week / 2) * 5 + day * 2 + Math.floor(day / 2)) % DRAWINGS;
  return { backgroundPositionX: `${(drawing * 100) / (DRAWINGS - 1)}%` };
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function daysSinceMonday(date: Date): number {
  return (date.getDay() + 6) % DAYS_PER_WEEK;
}

interface WateringHistoryGridProps {
  waterings: WateringEntry[];
  onSelectWatering: (wateringId: number) => void;
}

export function WateringHistoryGrid({ waterings, onSelectWatering }: WateringHistoryGridProps) {
  const { byDaysAgo, todayColumn } = useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    const buckets = new Map<number, WateringEntry[]>();
    for (const w of waterings) {
      const daysAgo = Math.round((today - startOfDay(new Date(w.wateringTime))) / DAY_MS);
      const bucket = buckets.get(daysAgo);
      if (bucket) bucket.push(w);
      else buckets.set(daysAgo, [w]);
    }
    return { byDaysAgo: buckets, todayColumn: daysSinceMonday(now) };
  }, [waterings]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled grid of day buttons, not a form fieldset
    <div className={note()} role="group" aria-label="Watering history, past 6 weeks">
      {Array.from({ length: WEEKS }, (_, week) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed-size calendar grid, position is the identity
        <div key={week} className={weekRow()}>
          {Array.from({ length: DAYS_PER_WEEK }, (_, day) => {
            const daysAgo = (WEEKS - 1 - week) * DAYS_PER_WEEK + todayColumn - day;
            if (daysAgo < 0) return null;

            const dayWaterings = byDaysAgo.get(daysAgo);

            if (!dayWaterings) {
              return (
                <div key={daysAgo} className={dayCell({ day: "empty" })} style={pickDrawing(week, day)} />
              );
            }

            const latest = dayWaterings[dayWaterings.length - 1]!;
            const fertilized = dayWaterings.some((w) => w.fertilized);

            return (
              <button
                key={daysAgo}
                type="button"
                className={dayCell({ day: fertilized ? "fertilized" : "watered" })}
                style={pickDrawing(week, day)}
                onClick={() => onSelectWatering(latest.id)}
                aria-label={`Edit watering on ${formatWateringDay(new Date(latest.wateringTime))}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
