"use client";

import { cva } from "class-variance-authority";
import { useState } from "react";
import { useRouter } from "waku";
import { apiClient } from "../api/client.ts";
import { frames, notebook, press } from "../styles/notebook.ts";
import type { IrrigationSummary } from "../types.ts";
import { formatCalendarDaysAgo } from "../utils.ts";
import { getExpectedDayRatio } from "../water-utils.ts";
import { DROP_WHITE } from "./icon-sprites.ts";
import { PixelIcon } from "./PixelIcon.tsx";
import { ThirstGauge } from "./ThirstGauge.tsx";

const row = cva([notebook.ruled, "flex items-center gap-2.5 h-[42px]"]);
const label = cva([notebook.ink, "flex-1 min-w-0 truncate"]);
const lastRun = cva([notebook.pencil]);
const runButton = cva([
  frames.blue,
  press,
  "w-9 h-8 p-0 box-border shrink-0 flex items-center justify-center bg-transparent",
]);
const errorText = cva([notebook.error, "pl-[22px] py-2"]);

interface IrrigationRowProps {
  irrigation: IrrigationSummary;
  loggedIn: boolean;
}

export function IrrigationRow({ irrigation, loggedIn }: IrrigationRowProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const ratio = getExpectedDayRatio(irrigation.daysUntilNextRun, irrigation.avgIntervalDays);

  const handleRun = async () => {
    setPending(true);
    setFailed(false);
    try {
      const res = await apiClient.api.garden.irrigate.$post();
      if (!res.ok) {
        setFailed(true);
        return;
      }
      router.reload();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className={row()}>
        <ThirstGauge ratio={ratio} />
        <span className={label()}>Irrigation</span>
        <span className={lastRun()}>
          {irrigation.lastRun ? formatCalendarDaysAgo(irrigation.lastRun) : "Never run"}
        </span>
        {loggedIn && (
          <button
            type="button"
            className={runButton()}
            onClick={handleRun}
            disabled={pending}
            aria-label="Log irrigation run"
          >
            <PixelIcon sprite={DROP_WHITE} />
          </button>
        )}
      </div>
      {failed && (
        <p className={errorText()} role="alert">
          Couldn't log irrigation
        </p>
      )}
    </>
  );
}
