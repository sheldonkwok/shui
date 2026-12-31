"use client";

import { cva } from "class-variance-authority";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../api/client.ts";
import { formatMonthRange } from "../garden-utils.ts";
import { notebook } from "../styles/notebook.ts";
import { cls, colors } from "../styles/palette.ts";
import type { ChoreWithStatus, PlantWithStats } from "../types.ts";
import { ChoreForm } from "./ChoreForm.tsx";
import { JournalHeading } from "./JournalHeading.tsx";

const iconButton = cva([
  cls.textPrimaryGreen,
  cls.hoverBgHover,
  "w-7 h-7 flex items-center justify-center rounded border-none bg-transparent cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
]);
const list = cva("list-none p-0 m-0");
const choreRow = cva([notebook.ruled, "flex items-center gap-2.5 h-14 pl-[26px] pr-[14px]"], {
  variants: {
    status: { due: "", done: "", upcoming: "[&>*]:opacity-50" },
  },
});
const choreText = cva("flex-1 min-w-0 pt-1.5 flex flex-col");
const tickBox = cva(
  "w-7 h-7 p-1 flex items-center justify-center rounded border-none bg-transparent cursor-pointer shrink-0 disabled:cursor-not-allowed",
);
const choreTitle = cva([notebook.ink, "text-lg leading-[1.15] truncate"], {
  variants: { done: { true: "line-through opacity-60", false: "" } },
});
const choreMeta = cva([notebook.pencil, "-mt-0.5 pb-1 pr-0.5 text-lg truncate"]);
const empty = cva([
  notebook.ruled,
  notebook.ink,
  cls.textMuted,
  "m-0 flex h-[46px] items-center pl-[51px] text-lg",
]);
const errorText = cva("pl-[51px] text-[11px] leading-tight text-red-700");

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

interface ChoreRowProps {
  chore: ChoreWithStatus;
  loggedIn: boolean;
  pending: boolean;
  onToggle: () => void;
  onRemove: () => void;
}

function ChoreRow({ chore, loggedIn, pending, onToggle, onRemove }: ChoreRowProps) {
  const done = chore.status === "done";
  return (
    <li className={choreRow({ status: chore.status })}>
      <button
        type="button"
        className={tickBox()}
        onClick={onToggle}
        disabled={!loggedIn || pending || chore.status === "upcoming"}
        aria-label={done ? `Mark ${chore.title} not done` : `Mark ${chore.title} done`}
      >
        <TickBox checked={done} />
      </button>
      <div className={choreText()}>
        <span className={choreTitle({ done })}>{chore.title}</span>
        <span className={choreMeta()}>
          {[chore.plantName, formatMonthRange(chore.startMonth, chore.endMonth)].filter(Boolean).join(" · ")}
        </span>
      </div>
      {loggedIn && (
        <button
          type="button"
          className={iconButton()}
          onClick={onRemove}
          disabled={pending}
          aria-label={`Delete ${chore.title}`}
        >
          <X size={14} />
        </button>
      )}
    </li>
  );
}

function useChoreRequest() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return { send, pending, error };
}

interface ChoreListProps {
  chores: ChoreWithStatus[];
  plants: PlantWithStats[];
  loggedIn: boolean;
}

export function ChoreList({ chores, plants, loggedIn }: ChoreListProps) {
  const [adding, setAdding] = useState(false);
  const { send, pending, error } = useChoreRequest();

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

      <ChoreForm
        open={adding}
        plants={plants}
        pending={pending}
        send={send}
        onAdded={() => setAdding(false)}
      />

      {chores.length > 0 ? (
        <ul className={list()}>
          {chores.map((chore) => (
            <ChoreRow
              key={chore.id}
              chore={chore}
              loggedIn={loggedIn}
              pending={pending}
              onToggle={() => toggleDone(chore)}
              onRemove={() => remove(chore)}
            />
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
