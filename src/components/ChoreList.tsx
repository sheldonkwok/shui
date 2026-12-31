"use client";

import { cva } from "class-variance-authority";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../api/client.ts";
import { formatMonthRange, monthName } from "../garden-utils.ts";
import { notebook } from "../styles/notebook.ts";
import { cls, colors } from "../styles/palette.ts";
import type { ChoreWithStatus, PlantWithStats } from "../types.ts";
import { JournalHeading } from "./JournalHeading.tsx";

const iconButton = cva([
  cls.textPrimaryGreen,
  cls.hoverBgHover,
  "w-7 h-7 flex items-center justify-center rounded border-none bg-transparent cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
]);
const list = cva("list-none p-0 m-0");
const choreRow = cva("flex items-center gap-2.5 min-h-[44px] pl-[26px] pr-[14px]", {
  variants: {
    status: { due: "", done: "", upcoming: "opacity-50" },
  },
});
const choreText = cva("flex-1 min-w-0 flex flex-col");
const tickBox = cva(
  "w-7 h-7 p-1 flex items-center justify-center rounded border-none bg-transparent cursor-pointer shrink-0 disabled:cursor-not-allowed",
);
const choreTitle = cva([notebook.ink, "text-lg leading-[1.15] truncate"], {
  variants: { done: { true: "line-through opacity-60", false: "" } },
});
const choreMeta = cva([notebook.pencil, "text-lg truncate"]);
const empty = cva([notebook.ink, cls.textMuted, "pl-[51px] text-lg"]);
const form = cva("flex flex-col gap-2 pl-[51px] pr-[18px] pb-2");
const formRow = cva("flex items-center gap-2");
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
const errorText = cva("pl-[51px] text-[11px] leading-tight text-red-700");

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/** A slightly crooked pencil box, ticked in green ink once the chore is done. */
function TickBox({ checked }: { checked: boolean }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M3.5 4.2 L16.3 3.6 L16.8 16.2 L3.2 16.6 Z"
        stroke={colors.textMuted}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {checked && (
        <path
          d="M5.5 10.5 L9 14 L18.5 2.5"
          stroke={colors.primaryGreen}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

interface ChoreListProps {
  chores: ChoreWithStatus[];
  /** Outdoor plants a new chore can be tied to. */
  plants: PlantWithStats[];
  loggedIn: boolean;
}

export function ChoreList({ chores, plants, loggedIn }: ChoreListProps) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const thisMonth = new Date().getMonth() + 1;
  const [startMonth, setStartMonth] = useState(thisMonth);
  const [endMonth, setEndMonth] = useState(thisMonth);
  const [plantId, setPlantId] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Runs a chore request and reloads on success, showing `failure` otherwise.
  const send = async (request: () => Promise<{ ok: boolean }>, failure: string) => {
    setPending(true);
    setError(null);
    try {
      const res = await request();
      if (!res.ok) {
        setError(failure);
        return false;
      }
      router.reload();
      return true;
    } catch {
      setError(failure);
      return false;
    } finally {
      setPending(false);
    }
  };

  const handleAdd = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const ok = await send(
      () => apiClient.api.garden.chores.$post({ json: { title: trimmed, startMonth, endMonth, plantId } }),
      "Couldn't add chore",
    );
    if (ok) {
      setTitle("");
      setAdding(false);
    }
  };

  const toggleDone = (chore: ChoreWithStatus) => {
    const param = { id: String(chore.id) };
    send(
      () =>
        chore.status === "done"
          ? apiClient.api.garden.chores[":id"].complete.$delete({ param })
          : apiClient.api.garden.chores[":id"].complete.$post({ param }),
      "Couldn't update chore",
    );
  };

  const remove = (chore: ChoreWithStatus) => {
    send(
      () => apiClient.api.garden.chores[":id"].$delete({ param: { id: String(chore.id) } }),
      "Couldn't delete chore",
    );
  };

  return (
    <section aria-label="Seasonal chores">
      <JournalHeading
        action={
          loggedIn && (
            <button
              type="button"
              className={iconButton()}
              onClick={() => setAdding((a) => !a)}
              aria-label={adding ? "Cancel new chore" : "Add a chore"}
            >
              {adding ? <X size={16} /> : <Plus size={16} />}
            </button>
          )
        }
      >
        Chores
      </JournalHeading>

      {adding && (
        <div className={form()}>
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
          <div className={formRow()}>
            <select
              className={select()}
              value={startMonth}
              onChange={(e) => setStartMonth(Number(e.target.value))}
              aria-label="From month"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {monthName(m)}
                </option>
              ))}
            </select>
            <span className={choreMeta()}>to</span>
            <select
              className={select()}
              value={endMonth}
              onChange={(e) => setEndMonth(Number(e.target.value))}
              aria-label="To month"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {monthName(m)}
                </option>
              ))}
            </select>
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
            <button
              type="button"
              className={addButton()}
              onClick={handleAdd}
              disabled={pending || !title.trim()}
            >
              Add
            </button>
          </div>
        </div>
      )}

      {chores.length > 0 ? (
        <ul className={list()}>
          {chores.map((chore) => (
            <li key={chore.id} className={choreRow({ status: chore.status })}>
              <button
                type="button"
                className={tickBox()}
                onClick={() => toggleDone(chore)}
                disabled={!loggedIn || pending || chore.status === "upcoming"}
                aria-label={
                  chore.status === "done" ? `Mark ${chore.title} not done` : `Mark ${chore.title} done`
                }
              >
                <TickBox checked={chore.status === "done"} />
              </button>
              <div className={choreText()}>
                <span className={choreTitle({ done: chore.status === "done" })}>{chore.title}</span>
                <span className={choreMeta()}>
                  {[chore.plantName, formatMonthRange(chore.startMonth, chore.endMonth)]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
              {loggedIn && (
                <button
                  type="button"
                  className={iconButton()}
                  onClick={() => remove(chore)}
                  disabled={pending}
                  aria-label={`Delete ${chore.title}`}
                >
                  <X size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        !adding && <p className={empty()}>No seasonal chores yet.</p>
      )}
      {error && (
        <p className={errorText()} role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
