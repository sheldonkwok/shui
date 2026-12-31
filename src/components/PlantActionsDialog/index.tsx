"use client";

import { cva } from "class-variance-authority";
import { useEffect, useState } from "react";
import { useRouter } from "waku";
import { useSession } from "../../hooks/useSession.ts";
import { useWaterings } from "../../hooks/useWaterings.ts";
import { cls, colors } from "../../styles/palette.ts";
import type { PlantLocation } from "../../types.ts";
import { Dialog, DialogContent } from "../ui/Dialog.tsx";
import { ButtonContainer } from "./ButtonContainer.tsx";
import { EditableName } from "./EditableName.tsx";
import { EditableSpecies } from "./EditableSpecies.tsx";
import { PlantStats } from "./PlantStats.tsx";
import { WateringEditPanel } from "./WateringEditPanel.tsx";
import { WateringHistoryGrid } from "./WateringHistoryGrid.tsx";

/** A wire paper clip holding the card to the journal, drawn over its top edge. */
function Paperclip() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="44"
      viewBox="0 0 18 44"
      fill="none"
      stroke={colors.paperclip}
      strokeWidth="2.2"
      strokeLinecap="round"
      className={paperclip()}
    >
      <path d="M8 28 V11 a2.5 2.5 0 0 1 5 0 V35 a5.5 5.5 0 0 1 -11 0 V8 a5 5 0 0 1 10 0 V27" />
    </svg>
  );
}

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

// An index card clipped onto the journal. The clip pokes above the card, so the content
// clips to the rounded corners on an inner wrapper rather than on the dialog itself.
const card = cva([cls.bgPageBackground, "p-0 overflow-visible"]);
const paperclip = cva("absolute -top-4 left-1/2 -translate-x-1/2 -rotate-6 z-10 pointer-events-none");
// Name on top, then stats beside the history grid so the squares sit level with the stats,
// with the action buttons down the right. The name and stats column gives way when narrow.
const actionsBody = cva(
  "grid grid-cols-[minmax(0,1fr)_auto_auto] grid-rows-[auto_1fr] overflow-hidden rounded-lg",
);
// The edit view takes over the whole card, so it stacks instead of splitting into columns.
const editBody = cva("flex flex-col overflow-hidden rounded-lg");
const leftPad = "pl-3.5 pr-2 min-[480px]:pl-5 min-[480px]:pr-3";
const nameCell = cva(["col-start-1 row-start-1 min-w-0 pt-[18px]", leftPad]);
const statsCell = cva(["col-start-1 row-start-2 min-w-0 pt-3.5 pb-[18px]", leftPad]);
const historyCell = cva("col-start-2 row-start-2 pt-3.5 pl-1 pr-[18px] min-[480px]:pl-1.5");
const buttonsCell = cva("col-start-3 row-start-1 row-span-2 flex");
// Outdoor plants have no per-plant watering, so the name block gets the whole card.
const outdoorBlock = cva("w-full box-border p-[18px] min-[480px]:px-5 flex flex-col gap-3.5 rounded-lg");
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

  // Closing the dialog drops the user back on the plant list, so the next open
  // always starts on the actions view.
  useEffect(() => {
    if (!open) setEditingId(null);
  }, [open]);

  // Falls back to the actions view if the edited watering is gone (e.g. deleted).
  const editing = editingId === null ? undefined : waterings.find((w) => w.id === editingId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={card()} onOpenAutoFocus={(e) => e.preventDefault()}>
        <Paperclip />
        {editing ? (
          <div className={editBody()}>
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
          </div>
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
