"use client";

import { cva } from "class-variance-authority";
import { useState } from "react";
import { apiClient } from "../api/client.ts";
import { monthName } from "../garden-utils.ts";
import { notebook } from "../styles/notebook.ts";
import { cls } from "../styles/palette.ts";
import type { PlantWithStats } from "../types.ts";

const form = cva([notebook.ruled, "flex flex-col pl-[51px] pr-[18px] pb-2"]);
const formRow = cva("flex h-[46px] items-center gap-2");
const textInput = cva([
  cls.textPrimaryGreenDark,
  cls.borderBPrimaryGreen,
  notebook.ink,
  "flex-1 min-w-0 bg-transparent border-0 border-b-2 outline-none text-lg py-0.5 px-0.5",
]);
const select = cva([
  cls.borderInput,
  cls.textPrimaryGreen,
  "h-8 rounded-md border bg-transparent px-1.5 text-[13px]",
]);
const addButton = cva([
  cls.bgPrimaryGreen,
  cls.hoverBgPrimaryGreenDark,
  "ml-auto h-8 px-3 rounded-md border-none text-white text-[13px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
]);
const separator = cva([notebook.pencil, "pr-0.5 text-lg truncate"]);

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

interface MonthSelectProps {
  value: number;
  onChange: (month: number) => void;
  label: string;
}

function MonthSelect({ value, onChange, label }: MonthSelectProps) {
  return (
    <select
      className={select()}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
    >
      {MONTHS.map((m) => (
        <option key={m} value={m}>
          {monthName(m)}
        </option>
      ))}
    </select>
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
        <select
          className={select()}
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
        </select>
        <button type="button" className={addButton()} onClick={handleAdd} disabled={pending || !title.trim()}>
          Add
        </button>
      </div>
    </div>
  );
}
