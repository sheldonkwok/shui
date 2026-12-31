import { describe, expect, it } from "vitest";
import * as sprites from "./icon-sprites.ts";

describe("icon sprites", () => {
  it.each(Object.entries(sprites))("%s is a rectangular grid drawn only from its palette", (_, sprite) => {
    const width = sprite.rows[0]!.length;
    for (const row of sprite.rows) {
      expect(row).toHaveLength(width);
      for (const key of row) if (key !== ".") expect(sprite.palette).toHaveProperty(key);
    }
  });
});
