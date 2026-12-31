/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import type { WateringEntry } from "../../types.ts";
import { WateringHistoryGrid } from "./WateringHistoryGrid.tsx";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function wateringOn(id: number, wateringTime: Date): WateringEntry {
  return { id, wateringTime: wateringTime.toISOString(), fertilized: false, repot: false };
}

function renderGrid(today: Date, waterings: WateringEntry[]) {
  vi.setSystemTime(today);
  const onSelectWatering = vi.fn();
  render(<WateringHistoryGrid waterings={waterings} onSelectWatering={onSelectWatering} />);
  const rows = Array.from(screen.getByRole("group", { name: /^Watering history/ }).children);
  return { rows, onSelectWatering };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("WateringHistoryGrid", () => {
  it.each(WEEKDAYS.map((name, index) => ({ name, index })))(
    "starts every row on Monday when today is $name",
    ({ name, index }) => {
      const today = new Date(2026, 11, 28 + index, 12);
      const daily = Array.from({ length: 60 }, (_, daysAgo) =>
        wateringOn(daysAgo, new Date(2026, 11, 28 + index - daysAgo, 12)),
      );
      const { rows, onSelectWatering } = renderGrid(today, daily);

      const weekdays = rows.map((row) =>
        Array.from(row.children, (cell) => cell.getAttribute("aria-label")?.match(/on (\w{3}),/)?.[1]),
      );
      expect(weekdays).toEqual([...Array(5).fill(WEEKDAYS), WEEKDAYS.slice(0, index + 1)]);

      const lastCell = rows.at(-1)!.lastElementChild;
      expect(lastCell).toHaveAccessibleName(new RegExp(`on ${name}, `));
      fireEvent.click(lastCell!);
      expect(onSelectWatering).toHaveBeenCalledWith(0);
    },
  );

  it("puts Sunday at the end of last week's row and Monday at the start of this week's", () => {
    const { rows, onSelectWatering } = renderGrid(new Date(2026, 11, 30, 12), [
      wateringOn(1, new Date(2026, 11, 27, 23, 59)),
      wateringOn(2, new Date(2026, 11, 28, 0, 1)),
    ]);

    fireEvent.click(rows[4]!.children[6]!);
    fireEvent.click(rows[5]!.children[0]!);

    expect(onSelectWatering.mock.calls).toEqual([[1], [2]]);
  });
});
