/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { EditableSpecies } from "./EditableSpecies.tsx";

const reload = vi.fn();

vi.mock("waku", () => ({
  useRouter: () => ({ reload }),
}));

const fetchMock = vi.fn();

beforeEach(() => {
  reload.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderSpecies() {
  render(<EditableSpecies plantId={1} species="Ficus lyrata" canEdit />);
  return screen.getByDisplayValue("Ficus lyrata");
}

function commit(input: HTMLElement, value: string) {
  fireEvent.click(input);
  fireEvent.change(input, { target: { value } });
  fireEvent.keyDown(input, { key: "Enter" });
}

describe("EditableSpecies classify", () => {
  it("calls the classify endpoint and reloads on success", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));
    const input = renderSpecies();

    commit(input, "Ficus");

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe("/api/plants/1/classify");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ species: "Ficus" });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows 'Species not found' and reverts the value on a 422", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: "not found" }), { status: 422 }));
    const input = renderSpecies();

    commit(input, "Notaplant");

    expect(await screen.findByRole("alert")).toHaveTextContent("Species not found");
    expect(input).toHaveValue("Ficus lyrata");
    expect(reload).not.toHaveBeenCalled();
  });

  it("shows a generic error and reverts the value on a 500", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: "boom" }), { status: 500 }));
    const input = renderSpecies();

    commit(input, "Notaplant");

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save species");
    expect(input).toHaveValue("Ficus lyrata");
    expect(reload).not.toHaveBeenCalled();
  });

  it("shows a generic error and reverts the value when the request throws", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const input = renderSpecies();

    commit(input, "Notaplant");

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save species");
    expect(input).toHaveValue("Ficus lyrata");
    expect(reload).not.toHaveBeenCalled();
  });
});

describe("EditableSpecies editing", () => {
  it("saves once when the field loses focus", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));
    const input = renderSpecies();

    fireEvent.click(input);
    fireEvent.change(input, { target: { value: "Fern" } });
    fireEvent.blur(input);

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("restores the value without saving on Escape", () => {
    const input = renderSpecies();

    fireEvent.click(input);
    fireEvent.change(input, { target: { value: "Fern" } });
    fireEvent.keyDown(input, { key: "Escape" });
    fireEvent.blur(input);

    expect(input).toHaveValue("Ficus lyrata");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("saves only the suggestion that was picked", async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).includes("api.gbif.org")
        ? new Response(
            JSON.stringify([{ canonicalName: "Ficus elastica", scientificName: "Ficus elastica Roxb." }]),
          )
        : new Response(JSON.stringify({}), { status: 200 }),
    );
    const input = renderSpecies();

    fireEvent.click(input);
    fireEvent.change(input, { target: { value: "Ficus e" } });
    fireEvent.mouseDown(await screen.findByRole("button", { name: "Ficus elastica" }));
    fireEvent.blur(input);

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    const saves = fetchMock.mock.calls.filter(([url]) => String(url).startsWith("/api/"));
    expect(saves.map(([, init]) => JSON.parse(init.body))).toEqual([{ species: "Ficus elastica" }]);
    expect(input).toHaveValue("Ficus elastica");
    expect(screen.queryByRole("button", { name: "Ficus elastica" })).toBeNull();
  });
});
