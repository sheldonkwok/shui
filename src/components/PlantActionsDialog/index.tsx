"use client";

import { cva } from "class-variance-authority";
import { useEffect, useState } from "react";
import { useRouter } from "waku";
import { useSession } from "../../hooks/useSession.ts";
import { useWaterings } from "../../hooks/useWaterings.ts";
import type { PlantLocation } from "../../types.ts";
import { Dialog, DialogContent } from "../ui/Dialog.tsx";
import { ButtonContainer } from "./ButtonContainer.tsx";
import { EditableName } from "./EditableName.tsx";
import { EditableSpecies } from "./EditableSpecies.tsx";
import { PlantStats } from "./PlantStats.tsx";
import { WateringEditPanel } from "./WateringEditPanel.tsx";
import { WateringHistoryGrid } from "./WateringHistoryGrid.tsx";

interface PlantActionsDialogProps {
  plantId: number;
  plantName: string;
  species: string | null;
  location: PlantLocation;
  lastWatered: Date | null;
  lastFertilized: Date | null;
  lastRepotted: Date | null;
  avgWateringIntervalDays: number | null;
  delayDaysRemaining: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const card = cva("p-0");
const paperclip = cva(
  "absolute -top-[15px] left-[round(down,calc(50%-11px),1px)] z-10 [image-rendering:pixelated] pointer-events-none",
);
const actionsBody = cva("grid grid-cols-[minmax(0,1fr)_auto_auto] grid-rows-[auto_1fr] py-[15px]");
const nameCell = cva("col-start-1 col-span-2 row-start-1 min-w-0 pl-[15px] pr-2");
const statsCell = cva("col-start-1 row-start-2 min-w-0 pt-4 pl-[15px]");
const historyCell = cva("col-start-2 row-start-2 pt-[22px] pr-[15px] min-[480px]:pr-5");
const buttonsCell = cva("col-start-3 row-start-1 row-span-2 flex");
const outdoorBlock = cva("box-border w-full px-[15px] pt-[15px] pb-[19px]");
const nameBlock = cva("flex flex-col gap-0.5");

export function PlantActionsDialog({
  plantId,
  plantName,
  species,
  location,
  lastWatered: lastWateredDate,
  lastFertilized: lastFertilizedDate,
  lastRepotted: lastRepottedDate,
  avgWateringIntervalDays,
  delayDaysRemaining,
  open,
  onOpenChange,
}: PlantActionsDialogProps) {
  const router = useRouter();
  const { loggedIn } = useSession();
  const outdoor = location === "outdoor";
  const { waterings, reload } = useWaterings(plantId, open && !outdoor);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) setEditingId(null);
  }, [open]);

  const editing = editingId === null ? undefined : waterings.find((w) => w.id === editingId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={card()} onOpenAutoFocus={(e) => e.preventDefault()}>
        <img src="/pixel/paperclip.png" alt="" width={22} height={48} className={paperclip()} />
        {editing ? (
          <WateringEditPanel
            plantId={plantId}
            watering={editing}
            waterings={waterings}
            loggedIn={loggedIn}
            onSelectWatering={setEditingId}
            onBack={() => setEditingId(null)}
            onChanged={() => {
              reload();
              router.reload();
            }}
          />
        ) : (
          <div className={outdoor ? outdoorBlock() : actionsBody()}>
            <div className={outdoor ? undefined : nameCell()}>
              <div className={nameBlock()}>
                <EditableName
                  plantId={plantId}
                  plantName={plantName}
                  onRenamed={() => router.reload()}
                  canEdit={loggedIn}
                />
                <EditableSpecies
                  plantId={plantId}
                  species={species}
                  onClassified={() => router.reload()}
                  canEdit={loggedIn}
                />
              </div>
            </div>
            {!outdoor && (
              <>
                <div className={statsCell()}>
                  <PlantStats
                    lastWateredDate={lastWateredDate}
                    avgWateringIntervalDays={avgWateringIntervalDays}
                    delayDaysRemaining={delayDaysRemaining}
                    lastFertilizedDate={lastFertilizedDate}
                    lastRepottedDate={lastRepottedDate}
                  />
                </div>
                <div className={historyCell()}>
                  <WateringHistoryGrid waterings={waterings} onSelectWatering={setEditingId} />
                </div>
                <div className={buttonsCell()}>
                  <ButtonContainer
                    plantId={plantId}
                    loggedIn={loggedIn}
                    open={open}
                    onOpenChange={onOpenChange}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
