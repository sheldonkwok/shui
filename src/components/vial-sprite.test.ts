import { describe, expect, it } from "vitest";
import { vialAt } from "./vial-sprite.ts";

const wetRows = (ratio: number) => vialAt(ratio).rows.filter((row) => /[LMWD]/.test(row)).length;

describe("vialAt", () => {
  it.each([0, 0.5, 1])("draws a rectangular grid from its palette at %s", (ratio) => {
    const { rows, palette } = vialAt(ratio);
    for (const row of rows) {
      expect(row).toHaveLength(rows[0]!.length);
      for (const key of row) if (key !== ".") expect(palette).toHaveProperty(key);
    }
  });

  it("holds more water as the ratio rises and is never quite empty", () => {
    expect(wetRows(0)).toBeGreaterThan(0);
    expect(wetRows(0.5)).toBeGreaterThan(wetRows(0));
    expect(wetRows(1)).toBeGreaterThan(wetRows(0.5));
  });
});
