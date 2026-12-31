import { readFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { LABEL_SCALE, METER, METER_LABELS } from "../src/components/meter-sprite.ts";
import { ICONS, renderScanlines } from "./icon-png.ts";

describe("meter icons", () => {
  it("draws the meter on a 64x64 grid using only its palette", () => {
    expect(METER.rows).toHaveLength(64);
    for (const row of METER.rows) {
      expect(row).toHaveLength(64);
      for (const key of row) if (key !== ".") expect(METER.palette).toHaveProperty(key);
    }
    for (const { pixels } of METER_LABELS) {
      for (const { x, y } of pixels) {
        expect(METER.rows[Math.floor(y / LABEL_SCALE)]![Math.floor(x / LABEL_SCALE)]).not.toBe(".");
      }
    }
  });

  it.each(ICONS)("$file matches the meter (run `pnpm icons` if not)", async ({ file, size }) => {
    const png = await readFile(new URL(`../${file}`, import.meta.url));
    expect(png.readUInt32BE(16)).toBe(size);
    expect(png.readUInt32BE(20)).toBe(size);
    const pixels = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
    expect(pixels.equals(renderScanlines(size))).toBe(true);
  });
});
