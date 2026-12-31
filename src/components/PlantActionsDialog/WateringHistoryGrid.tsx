"use client";

import { cva } from "class-variance-authority";
import { useMemo } from "react";
import { cls, colors } from "../../styles/palette.ts";
import type { WateringEntry } from "../../types.ts";
import { formatWateringDay } from "../../utils.ts";

const WEEKS = 6;
const DAYS_PER_WEEK = 7;
const DAY_MS = 1000 * 60 * 60 * 24;

const grid = cva("flex min-w-fit box-border flex-col gap-[3px]");
const weekRow = cva("flex flex-row items-center gap-[3px]");
const dayCell = cva("w-2.5 h-2.5 min-[480px]:w-3 min-[480px]:h-3 p-0 box-border border-solid", {
  variants: {
    watered: {
      true: "border-2 cursor-pointer hover:brightness-90",
      false: [cls.borderPencil, "border"],
    },
  },
  defaultVariants: { watered: false },
});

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
    <div className={grid()} role="group" aria-label="Watering history, past 6 weeks">
      {Array.from({ length: WEEKS }, (_, week) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed-size calendar grid, position is the identity
        <div key={week} className={weekRow()}>
          {Array.from({ length: DAYS_PER_WEEK }, (_, day) => {
            const daysAgo = (WEEKS - 1 - week) * DAYS_PER_WEEK + todayColumn - day;
            if (daysAgo < 0) return null;

            const dayWaterings = byDaysAgo.get(daysAgo);

            if (!dayWaterings) {
              return <div key={daysAgo} className={dayCell()} />;
            }

            const latest = dayWaterings[dayWaterings.length - 1]!;
            const fertilized = dayWaterings.some((w) => w.fertilized);

            return (
              <button
                key={daysAgo}
                type="button"
                className={dayCell({ watered: true })}
                style={
                  fertilized
                    ? { background: colors.fertilized, borderColor: colors.fertilizedEdge }
                    : { background: colors.waterBlue, borderColor: colors.waterBlueEdge }
                }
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
