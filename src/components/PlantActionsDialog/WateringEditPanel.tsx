"use client";

import { cva } from "class-variance-authority";
import { useMemo, useState } from "react";
import { apiClient } from "../../api/client.ts";
import { frames, notebook, press } from "../../styles/notebook.ts";
import { cls } from "../../styles/palette.ts";
import type { WateringEntry } from "../../types.ts";
import { formatCalendarDaysAgo, formatWateringDay, formatWateringTime } from "../../utils.ts";
import { BACK, CALENDAR, CLOCK, DROP, NEXT, POT, PREVIOUS, SPROUT, TRASH } from "../icon-sprites.ts";
import { PixelIcon } from "../PixelIcon.tsx";
import { Separator } from "../ui/Separator.tsx";
import { Toggle } from "../ui/Toggle.tsx";

const panel = cva("flex w-full min-w-0 box-border flex-col gap-3 px-[15px] pt-[15px] pb-[19px]");
const header = cva("flex items-center gap-2 h-8 -mx-2");
const iconButton = cva([
  cls.hoverBgCream,
  "flex w-8 h-8 p-0 shrink-0 items-center justify-center border-none bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
]);
const title = cva([notebook.ink, "flex-1 min-w-0 truncate"]);
const siblingNav = cva([notebook.pencil, "flex items-center"]);
const rule = cva(cls.bgRule);
const statsList = cva("flex flex-col gap-1");
const statRow = cva([notebook.pencil, "flex items-center gap-2.5 h-[26px]"]);
const controls = cva("flex items-center gap-2");
const panelError = cva(notebook.error);
const deleteButton = cva([
  notebook.body,
  frames.cream,
  press,
  "ml-auto flex h-10 items-center gap-2 px-3 box-border bg-transparent text-red-700",
]);

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

interface WateringEditPanelProps {
  plantId: number;
  watering: WateringEntry;
  waterings: WateringEntry[];
  loggedIn: boolean;
  onSelectWatering: (wateringId: number) => void;
  onBack: () => void;
  onChanged: () => void;
}

export function WateringEditPanel({
  plantId,
  watering,
  waterings,
  loggedIn,
  onSelectWatering,
  onBack,
  onChanged,
}: WateringEditPanelProps) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const wateredAt = new Date(watering.wateringTime);

  const sameDay = useMemo(() => {
    const day = startOfDay(new Date(watering.wateringTime));
    return waterings.filter((w) => startOfDay(new Date(w.wateringTime)) === day);
  }, [waterings, watering.wateringTime]);
  const position = sameDay.findIndex((w) => w.id === watering.id);

  const handleFlagChange = async (patch: { fertilized?: boolean; repot?: boolean }) => {
    setPending(true);
    setFailed(false);
    try {
      const res = await apiClient.api.plants[":id"].waterings[":wateringId"].$patch({
        param: { id: String(plantId), wateringId: String(watering.id) },
        json: patch,
      });
      if (!res.ok) {
        setFailed(true);
        return;
      }
      onChanged();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    setPending(true);
    setFailed(false);
    try {
      const res = await apiClient.api.plants[":id"].waterings[":wateringId"].$delete({
        param: { id: String(plantId), wateringId: String(watering.id) },
      });
      if (!res.ok) {
        setFailed(true);
        return;
      }
      onChanged();
      onBack();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={panel()}>
      <div className={header()}>
        <button type="button" className={iconButton()} onClick={onBack} aria-label="Back to plant actions">
          <PixelIcon sprite={BACK} scale={2} />
        </button>
        <span className={title()}>Watering</span>
        {sameDay.length > 1 && (
          <div className={siblingNav()}>
            <button
              type="button"
              className={iconButton()}
              onClick={() => onSelectWatering(sameDay[position - 1]!.id)}
              disabled={position <= 0}
              aria-label="Previous watering this day"
            >
              <PixelIcon sprite={PREVIOUS} scale={2} />
            </button>
            <span>
              {position + 1}/{sameDay.length}
            </span>
            <button
              type="button"
              className={iconButton()}
              onClick={() => onSelectWatering(sameDay[position + 1]!.id)}
              disabled={position === sameDay.length - 1}
              aria-label="Next watering this day"
            >
              <PixelIcon sprite={NEXT} scale={2} />
            </button>
          </div>
        )}
      </div>

      <Separator className={rule()} />

      <div className={statsList()}>
        <div className={statRow()} role="img" aria-label="Watering date">
          <PixelIcon sprite={CALENDAR} />
          <span>{formatWateringDay(wateredAt)}</span>
        </div>
        <div className={statRow()} role="img" aria-label="Watering time">
          <PixelIcon sprite={CLOCK} />
          <span>{formatWateringTime(wateredAt)}</span>
        </div>
        <div className={statRow()} role="img" aria-label="Watered">
          <PixelIcon sprite={DROP} />
          <span>{formatCalendarDaysAgo(wateredAt)}</span>
        </div>
      </div>

      <Separator className={rule()} />

      <div className={controls()}>
        <Toggle
          pressed={watering.fertilized}
          onPressedChange={(fertilized) => handleFlagChange({ fertilized })}
          disabled={!loggedIn || pending}
          aria-label="Toggle fertilize"
        >
          <PixelIcon sprite={SPROUT} />
        </Toggle>
        <Toggle
          pressed={watering.repot}
          onPressedChange={(repot) => handleFlagChange({ repot })}
          disabled={!loggedIn || pending}
          tone="slate"
          aria-label="Toggle repot"
        >
          <PixelIcon sprite={POT} />
        </Toggle>
        <button
          type="button"
          className={deleteButton()}
          onClick={handleDelete}
          disabled={!loggedIn || pending}
          aria-label="Delete watering"
        >
          <PixelIcon sprite={TRASH} />
          Delete
        </button>
      </div>
      {failed && (
        <p className={panelError()} role="alert">
          Couldn't save changes
        </p>
      )}
    </div>
  );
}
