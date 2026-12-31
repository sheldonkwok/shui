"use client";

import { cva } from "class-variance-authority";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../api/client.ts";
import { usePlantLocation } from "../hooks/usePlantLocation.ts";
import { useSession } from "../hooks/useSession.ts";
import { frames, notebook } from "../styles/notebook.ts";
import { cls } from "../styles/palette.ts";
import type { ChoreWithStatus, IrrigationSummary, PlantWithStats } from "../types.ts";
import { ChoreList } from "./ChoreList.tsx";
import { IrrigationRow } from "./IrrigationRow.tsx";
import { JournalHeading } from "./JournalHeading.tsx";
import { LocationToggle } from "./LocationToggle.tsx";
import { Meter } from "./Meter.tsx";
import { MonsteraPixel } from "./MonsteraPixel.tsx";
import { Plant } from "./Plant.tsx";
import { RingBinding } from "./RingBinding.tsx";

const soil = cva(
  "absolute inset-x-0 top-[82px] h-[46px] bg-[url(/pixel/soil.png)] bg-repeat-x [image-rendering:pixelated] pointer-events-none",
);
const notebookWrap = cva("relative pt-[72px]");
const logoMark = cva("absolute top-0 left-[round(down,calc(50%-32px),1px)] w-16 h-16 z-[3]");
const sproutButton = cva(
  "absolute top-[18px] right-7 z-[3] block p-1.5 bg-transparent border-none cursor-pointer",
);
const page = cva([
  frames.paper,
  "relative px-[19px] pt-[21px] pb-[35px] shadow-[3px_3px_0_#e8d9bf,6px_6px_0_#dccbab]",
]);
const draftRow = cva([notebook.ruledActive, "flex items-center h-[42px] pl-[22px]"]);
const draftInput = cva([
  notebook.ink,
  cls.placeholderPencil,
  "flex-1 min-w-0 rounded-none bg-transparent border-0 outline-none p-0",
]);
const addError = cva([notebook.error, "pl-[22px] py-2"]);
const list = cva("list-none p-0 m-0");
const emptyPage = cva(
  "relative min-h-[126px] pl-[22px] pr-[92px] bg-[linear-gradient(transparent_41px,#ebe2d1_41px)] bg-[size:100%_42px]",
);
const emptyArrow = cva("absolute right-1.5 top-0 [image-rendering:pixelated]");
const noPlants = cva([notebook.ink, "m-0 leading-[42px]!"]);

function thirstBand(daysUntilNextWatering: number | null): number {
  if (daysUntilNextWatering === null) return 2;
  if (daysUntilNextWatering <= 1) return 0;
  if (daysUntilNextWatering <= 3) return 1;
  return 2;
}

function withBandGaps(plants: PlantWithStats[]) {
  return plants.map((plant, i) => ({
    plant,
    gap:
      i > 0 && thirstBand(plant.daysUntilNextWatering) !== thirstBand(plants[i - 1]!.daysUntilNextWatering),
  }));
}

interface PlantListClientProps {
  plants: PlantWithStats[];
  garden: { irrigation: IrrigationSummary; chores: ChoreWithStatus[] };
}

export function PlantListClient({ plants: allPlants, garden }: PlantListClientProps) {
  const { loggedIn } = useSession();
  const router = useRouter();
  const [location, setLocation] = usePlantLocation();
  const plants = useMemo(() => allPlants.filter((p) => p.location === location), [allPlants, location]);
  const rows = useMemo(
    () => (location === "indoor" ? withBandGaps(plants) : plants.map((plant) => ({ plant, gap: false }))),
    [plants, location],
  );
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [addFailed, setAddFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const commit = async () => {
    const name = draft.trim();
    if (!name) {
      setAdding(false);
      return;
    }
    setPending(true);
    setAddFailed(false);
    try {
      const res = await apiClient.api.plants.$post({ json: { name, location } });
      if (!res.ok) {
        setAddFailed(true);
        return;
      }
      setDraft("");
      router.reload();
    } catch {
      setAddFailed(true);
    } finally {
      setPending(false);
    }
  };

  const handleSproutClick = () => {
    if (pending) return;
    if (adding && draft.trim()) {
      commit();
      return;
    }
    setAdding(true);
  };

  return (
    <>
      <div aria-hidden="true" className={soil()} />
      <div className={notebookWrap()}>
        <div className={logoMark()}>
          <Meter />
        </div>
        <LocationToggle value={location} onChange={setLocation} />
        {loggedIn ? (
          <button
            type="button"
            aria-label="Add a new plant"
            onClick={handleSproutClick}
            className={sproutButton()}
          >
            <MonsteraPixel />
          </button>
        ) : (
          <a href="/auth/google" aria-label="Log in to add a plant" className={sproutButton()}>
            <MonsteraPixel />
          </a>
        )}
        <div className={page()}>
          <RingBinding />
          {adding && (
            <div className={draftRow()}>
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setAddFailed(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commit();
                  }
                  if (e.key === "Escape") {
                    setAdding(false);
                    setDraft("");
                    setAddFailed(false);
                  }
                }}
                onBlur={() => {
                  if (!draft.trim()) setAdding(false);
                }}
                placeholder={location === "indoor" ? "Add a new plant" : "Add an outdoor plant"}
                disabled={pending}
                className={draftInput()}
              />
            </div>
          )}
          {addFailed && (
            <p className={addError()} role="alert">
              Couldn't add plant
            </p>
          )}
          {location === "outdoor" && (
            <div>
              <IrrigationRow irrigation={garden.irrigation} loggedIn={loggedIn} />
              <ChoreList chores={garden.chores} plants={plants} loggedIn={loggedIn} />
              <JournalHeading>Plants</JournalHeading>
            </div>
          )}
          {plants.length > 0 ? (
            <ul className={list()}>
              {rows.map(({ plant, gap }) => (
                <Plant key={plant.id} plant={plant} gap={gap} />
              ))}
            </ul>
          ) : (
            <div className={emptyPage()}>
              <img src="/pixel/arrow.png" alt="" width={78} height={74} className={emptyArrow()} />
              <p className={noPlants()}>
                {location === "indoor"
                  ? "No plants yet. Add your first plant above!"
                  : "No outdoor plants yet. Add your first one above!"}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
