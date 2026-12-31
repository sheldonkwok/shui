"use client";

import { cva } from "class-variance-authority";
import { useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../api/client.ts";
import { formatMonthRange } from "../garden-utils.ts";
import { notebook } from "../styles/notebook.ts";
import { cls } from "../styles/palette.ts";
import type { ChoreWithStatus, PlantWithStats } from "../types.ts";
import { ChoreForm } from "./ChoreForm.tsx";
import { BOX, BOX_CHECKED, CROSS, PLUS } from "./icon-sprites.ts";
import { JournalHeading } from "./JournalHeading.tsx";
import { PixelIcon } from "./PixelIcon.tsx";

const iconButton = cva([
  cls.hoverBgCream,
  "w-8 h-8 -mr-2 p-0 shrink-0 flex items-center justify-center border-none bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
]);
const list = cva("list-none p-0 m-0");
const choreRow = cva([notebook.ruled, "flex items-center h-16"]);
const choreText = cva("flex-1 min-w-0");
const choreLine = cva("flex items-center justify-between gap-2 h-6");
const tickBox = cva(
  "w-[34px] h-11 -ml-1 p-0 shrink-0 flex items-center border-none bg-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
);
const tick = cva("-mt-1");
const choreTitle = cva([notebook.body, "min-w-0 truncate"], {
  variants: {
    status: {
      due: cls.textPrimaryGreen,
      done: [cls.textInkFaded, "line-through decoration-2"],
      upcoming: cls.textInkFaded,
    },
  },
});
const choreMeta = cva([notebook.pencil, "min-w-0 truncate"]);
const choreMonths = cva([notebook.pencil, "shrink-0"]);
const empty = cva([notebook.ruled, notebook.pencil, "m-0 flex h-[52px] items-center pl-[22px]"]);
const errorText = cva([notebook.error, "pl-[22px] py-2"]);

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
    <li className={choreRow()}>
      <button
        type="button"
        className={tickBox()}
        onClick={onToggle}
        disabled={!loggedIn || pending || chore.status === "upcoming"}
        aria-label={done ? `Mark ${chore.title} not done` : `Mark ${chore.title} done`}
      >
        <PixelIcon sprite={done ? BOX_CHECKED : BOX} scale={2} className={tick()} />
      </button>
      <div className={choreText()}>
        <div className={choreLine()}>
          <span className={choreTitle({ status: chore.status })}>{chore.title}</span>
          {loggedIn && (
            <button
              type="button"
              className={iconButton()}
              onClick={onRemove}
              disabled={pending}
              aria-label={`Delete ${chore.title}`}
            >
              <PixelIcon sprite={CROSS} scale={2} />
            </button>
          )}
        </div>
        <div className={choreLine()}>
          {chore.plantName && <span className={choreMeta()}>{chore.plantName}</span>}
          <span className={choreMonths()}>{formatMonthRange(chore.startMonth, chore.endMonth)}</span>
        </div>
      </div>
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
              <PixelIcon sprite={adding ? CROSS : PLUS} scale={2} />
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
