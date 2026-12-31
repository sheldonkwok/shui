"use client";

import { cva } from "class-variance-authority";
import { useState } from "react";
import { apiClient } from "../api/client.ts";
import { monthName } from "../garden-utils.ts";
import { frames, notebook, press } from "../styles/notebook.ts";
import { cls } from "../styles/palette.ts";
import type { PlantWithStats } from "../types.ts";
import { DOWN } from "./icon-sprites.ts";
import { PixelIcon } from "./PixelIcon.tsx";

const form = cva([notebook.ruled, "flex flex-col gap-2 pl-[22px] py-2.5"]);
const formRow = cva("flex items-center gap-2");
const textInput = cva([
  cls.borderBPrimaryGreen,
  cls.placeholderPencil,
  notebook.ink,
  "flex-1 min-w-0 rounded-none bg-transparent border-0 border-b-2 border-solid outline-none py-1.5 px-0",
]);
const selectWrap = cva([frames.cream, "relative min-w-0 inline-flex items-center"]);
const select = cva([
  notebook.ink,
  "h-9 min-w-0 max-w-full appearance-none border-none bg-transparent pl-2.5 pr-9 truncate cursor-pointer",
]);
const selectArrow = cva("absolute right-2.5 pointer-events-none");
const addButton = cva([
  notebook.body,
  frames.green,
  press,
  "ml-auto h-[38px] px-3.5 shrink-0 bg-transparent text-white",
]);
const separator = cva([notebook.pencil]);

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

function PixelSelect(props: React.ComponentProps<"select">) {
  return (
    <span className={selectWrap()}>
      <select className={select()} {...props} />
      <PixelIcon sprite={DOWN} scale={2} className={selectArrow()} />
    </span>
  );
}

interface MonthSelectProps {
  value: number;
  onChange: (month: number) => void;
  label: string;
}

function MonthSelect({ value, onChange, label }: MonthSelectProps) {
  return (
    <PixelSelect value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label}>
      {MONTHS.map((m) => (
        <option key={m} value={m}>
          {monthName(m)}
        </option>
      ))}
    </PixelSelect>
  );
}

interface ChoreFormProps {
  open: boolean;
  plants: PlantWithStats[];
  pending: boolean;
  send: (request: () => Promise<{ ok: boolean }>, failure: string) => Promise<boolean>;
  onAdded: () => void;
}

export function ChoreForm({ open, plants, pending, send, onAdded }: ChoreFormProps) {
  const [title, setTitle] = useState("");
  const thisMonth = new Date().getMonth() + 1;
  const [startMonth, setStartMonth] = useState(thisMonth);
  const [endMonth, setEndMonth] = useState(thisMonth);
  const [plantId, setPlantId] = useState<number | null>(null);

  const handleAdd = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const ok = await send(
      () => apiClient.api.garden.chores.$post({ json: { title: trimmed, startMonth, endMonth, plantId } }),
      "Couldn't add chore",
    );
    if (ok) {
      setTitle("");
      onAdded();
    }
  };

  if (!open) return null;

  return (
    <div className={form()}>
      <div className={formRow()}>
        <input
          className={textInput()}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="New chore, e.g. Prune roses"
          aria-label="Chore"
          disabled={pending}
          // biome-ignore lint/a11y/noAutofocus: the form only opens when the user asks for it
          autoFocus
        />
      </div>
      <div className={formRow()}>
        <MonthSelect value={startMonth} onChange={setStartMonth} label="From month" />
        <span className={separator()}>to</span>
        <MonthSelect value={endMonth} onChange={setEndMonth} label="To month" />
      </div>
      <div className={formRow()}>
        <PixelSelect
          value={plantId ?? ""}
          onChange={(e) => setPlantId(e.target.value ? Number(e.target.value) : null)}
          aria-label="Chore plant"
        >
          <option value="">Whole garden</option>
          {plants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </PixelSelect>
        <button type="button" className={addButton()} onClick={handleAdd} disabled={pending || !title.trim()}>
          Add
        </button>
      </div>
    </div>
  );
}
