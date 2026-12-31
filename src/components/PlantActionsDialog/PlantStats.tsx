import { cva } from "class-variance-authority";
import { notebook } from "../../styles/notebook.ts";
import { calendarDaysAgo } from "../../utils.ts";
import { CLOCK, CROSS, DROP, LOOP, POT, SPROUT } from "../icon-sprites.ts";
import { PixelIcon } from "../PixelIcon.tsx";

const statsList = cva("flex flex-col gap-1");
const statRow = cva("flex flex-wrap items-center gap-x-2.5 min-h-[26px]");
const statValue = cva(notebook.pencil);
const delayValue = cva([notebook.pencil, "flex items-center gap-1"]);

interface PlantStatsProps {
  lastWateredDate: Date | null;
  avgWateringIntervalDays: number | null;
  delayDaysRemaining: number | null;
  lastFertilizedDate: Date | null;
  lastRepottedDate: Date | null;
}

function DaysAgo({ date }: { date: Date | null }) {
  return date ? <span className={statValue()}>{calendarDaysAgo(date)}d</span> : <PixelIcon sprite={CROSS} />;
}

export function PlantStats({
  lastWateredDate,
  avgWateringIntervalDays,
  delayDaysRemaining,
  lastFertilizedDate,
  lastRepottedDate,
}: PlantStatsProps) {
  return (
    <div className={statsList()}>
      <div className={statRow()} role="img" aria-label="Last watered">
        <PixelIcon sprite={DROP} />
        <DaysAgo date={lastWateredDate} />
      </div>
      <div
        className={statRow()}
        role="img"
        aria-label={
          delayDaysRemaining !== null
            ? `Average watering interval, delayed ${delayDaysRemaining}d`
            : "Average watering interval"
        }
      >
        <PixelIcon sprite={LOOP} />
        {avgWateringIntervalDays !== null ? (
          <span className={statValue()}>~{Math.round(avgWateringIntervalDays)}d</span>
        ) : (
          <PixelIcon sprite={CROSS} />
        )}
        {delayDaysRemaining !== null && (
          <span className={delayValue()}>
            <PixelIcon sprite={CLOCK} />
            {delayDaysRemaining}d
          </span>
        )}
      </div>
      <div className={statRow()} role="img" aria-label="Last fertilized">
        <PixelIcon sprite={SPROUT} />
        <DaysAgo date={lastFertilizedDate} />
      </div>
      {lastRepottedDate && (
        <div className={statRow()} role="img" aria-label="Last repotted">
          <PixelIcon sprite={POT} />
          <DaysAgo date={lastRepottedDate} />
        </div>
      )}
    </div>
  );
}
