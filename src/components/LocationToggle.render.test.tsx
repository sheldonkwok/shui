/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { LocationToggle } from "./LocationToggle.tsx";
import { HOSE_COIL, WATERING_CAN } from "./location-sprites.ts";

describe("LocationToggle", () => {
  it("shows house plants and switches to the garden", () => {
    const onChange = vi.fn();
    render(<LocationToggle value="indoor" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "House plants, switch to the garden" }));
    expect(onChange).toHaveBeenCalledWith("outdoor");
  });

  it("shows the garden and switches to house plants", () => {
    const onChange = vi.fn();
    render(<LocationToggle value="outdoor" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Garden, switch to house plants" }));
    expect(onChange).toHaveBeenCalledWith("indoor");
  });

  it.each([
    ["watering can", WATERING_CAN],
    ["hose coil", HOSE_COIL],
  ])("%s sprite is a 32x32 grid drawn only from its palette", (_, sprite) => {
    expect(sprite.rows).toHaveLength(32);
    for (const row of sprite.rows) {
      expect(row).toHaveLength(32);
      for (const key of row) if (key !== ".") expect(sprite.palette).toHaveProperty(key);
    }
  });
});
