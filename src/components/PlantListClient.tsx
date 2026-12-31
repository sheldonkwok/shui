"use client";

import { cva } from "class-variance-authority";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../api/client.ts";
import { usePlantLocation } from "../hooks/usePlantLocation.ts";
import { useSession } from "../hooks/useSession.ts";
import { notebook } from "../styles/notebook.ts";
import { cls, colors } from "../styles/palette.ts";
import type { ChoreWithStatus, IrrigationSummary, PlantWithStats } from "../types.ts";
import { ChoreList } from "./ChoreList.tsx";
import { IrrigationRow } from "./IrrigationRow.tsx";
import { JournalHeading } from "./JournalHeading.tsx";
import { LocationToggle } from "./LocationToggle.tsx";
import { MonsteraPixel } from "./MonsteraPixel.tsx";
import { PencilLine } from "./PencilLine.tsx";
import { Plant } from "./Plant.tsx";
import { SpiralBinding } from "./SpiralBinding.tsx";

const container = cva("mb-10");
// pt-[52px] reserves room above the panel for the logo mark, which sinks
// 12px into the panel's top edge (64px mark, 52px of it stays above).
const panelWrap = cva("relative pt-[52px]");
const logoMark = cva("absolute top-0 left-1/2 -translate-x-1/2 w-16 h-16 z-10 [image-rendering:pixelated]");
// Sits on the right edge of the dirt strip: top = panel top (52px) + dirt height (10px) - button height (32px).
const sproutButton = cva([
  cls.textPrimaryGreen,
  cls.hoverTextPrimaryGreenDark,
  "absolute top-[30px] right-[34px] z-[11] w-8 h-8 p-0 bg-transparent border-none cursor-pointer flex flex-col items-center transition-colors duration-200",
]);
// A journal page: square-ish spine edge on the left where the spiral binds it, sheets stacked under it.
const panelCard = cva([cls.bgPageBackground, notebook.pageStack, "relative rounded-[3px_14px_14px_3px]"]);
const dirtBed = cva([cls.bgToggleActive, "h-2.5 rounded-[3px_14px_0_0]"]);
const paper = cva([notebook.dotGrid, "pt-3 pb-[46px] rounded-[0_0_14px_3px]"]);
const draftRow = cva("flex items-center h-[46px] pl-[51px] pr-[86px]");
const draftField = cva("flex-1 min-w-0 flex flex-col");
const draftInput = cva([
  notebook.ink,
  "w-full bg-transparent border-0 outline-none text-xl leading-[1.2] pt-1 px-px",
  cls.placeholderPencilGrey,
]);
const addError = cva("pl-[51px] pr-3 pt-1 text-[11px] leading-tight text-red-700");
const list = cva("list-none p-0 m-0");
// Room for the pencil arrow that points up at the monstera.
const emptyPage = cva("relative h-[150px]");
const emptyArrow = cva("absolute right-[30px] top-0");
const noPlants = cva([
  notebook.ink,
  cls.textMuted,
  "absolute left-11 right-24 top-16 m-0 text-xl leading-[1.3]",
]);

// A few darker specks scattered across the dirt strip, plus a darker top edge.
const DIRT_STYLE: React.CSSProperties = {
  backgroundImage: [
    "radial-gradient(circle at 6px 4px, color-mix(in oklch, #d8b88b 62%, #1e3f2b) 0 1.2px, transparent 1.2px)",
    "radial-gradient(circle at 23px 7px, color-mix(in oklch, #d8b88b 62%, #1e3f2b) 0 1px, transparent 1px)",
    "radial-gradient(circle at 38px 3px, color-mix(in oklch, #d8b88b 62%, #1e3f2b) 0 1.4px, transparent 1.4px)",
    "radial-gradient(circle at 52px 6px, color-mix(in oklch, #d8b88b 62%, #1e3f2b) 0 1px, transparent 1px)",
  ].join(","),
  backgroundRepeat: "repeat-x",
  backgroundSize: "68px 100%",
  borderTop: "3px solid color-mix(in oklch, #d8b88b 78%, #1e3f2b)",
};

/** A pencil arrow curving up from the empty-state note to the monstera. */
function EmptyArrow() {
  return (
    <svg
      aria-hidden="true"
      width="78"
      height="74"
      viewBox="0 0 78 74"
      fill="none"
      stroke={colors.pencilGrey}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={emptyArrow()}
    >
      <path d="M6 68 C 24 66, 52 54, 54 10" />
      <path d="M45 18 L54 8 L61 19" />
    </svg>
  );
}

/** Thirst band: 0 = thirsty, 1 = coming up, 2 = settled. */
function thirstBand(daysUntilNextWatering: number | null): number {
  if (daysUntilNextWatering === null) return 2;
  if (daysUntilNextWatering <= 1) return 0;
  if (daysUntilNextWatering <= 3) return 1;
  return 2;
}

/** Flags rows where the thirst band changes so a silent gap can be rendered. Expects plants already sorted thirstiest-first. */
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
  // Outdoor plants share one irrigation schedule, so thirst bands don't apply to them.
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
    <div className={container()}>
      <div className={panelWrap()}>
        <img src="/shui.png" alt="Shui" className={logoMark()} />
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
        <div className={panelCard()}>
          <div aria-hidden="true" className={dirtBed()} style={DIRT_STYLE} />
          <SpiralBinding />
          <div className={paper()}>
            {adding && (
              <div className={draftRow()}>
                <div className={draftField()}>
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
                  <PencilLine color={colors.primaryGreen} />
                </div>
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
                <EmptyArrow />
                <p className={noPlants()}>
                  {location === "indoor"
                    ? "No plants yet. Add your first plant above!"
                    : "No outdoor plants yet. Add your first one above!"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
