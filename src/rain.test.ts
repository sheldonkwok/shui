import { asc } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDB } from "./db.ts";
import { fetchRecentRain, locateZip, recordRainWaterings } from "./rain.ts";
import { irrigationRuns } from "./schema.ts";
import { cleanupTestDB, mockOpenMeteo, TEST_GARDEN } from "./test-utils.ts";

// 9 AM PST on Nov 17, 2026 (17:00 UTC).
const NOW = new Date("2026-11-17T17:00:00Z");
const { zip: ZIP, ...LOCATION } = TEST_GARDEN;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("locateZip", () => {
  it("looks the ZIP code up as a US postal code", async () => {
    const fetchMock = mockOpenMeteo({});

    expect(await locateZip(ZIP)).toEqual(LOCATION);

    const url = new URL(String(fetchMock.mock.calls[0]![0]));
    expect(url.hostname).toBe("geocoding-api.open-meteo.com");
    expect(url.searchParams.get("name")).toBe(ZIP);
    expect(url.searchParams.get("countryCode")).toBe("US");
  });

  it("prefers the place that lists the ZIP code among its postcodes", async () => {
    const elsewhere = { zip: "11111", latitude: 1, longitude: 2, timezone: "America/New_York" };
    mockOpenMeteo({}, [elsewhere, TEST_GARDEN]);

    expect(await locateZip(ZIP)).toEqual(LOCATION);
  });

  it("throws when the ZIP code isn't found", async () => {
    mockOpenMeteo({}, []);

    await expect(locateZip("00000")).rejects.toThrow("No location found for ZIP code 00000");
  });
});

describe("fetchRecentRain", () => {
  it("asks for daily rain in inches at the location, in its timezone", async () => {
    const fetchMock = mockOpenMeteo({ "2026-11-17": 0 });

    await fetchRecentRain(LOCATION, NOW);

    const url = new URL(String(fetchMock.mock.calls[0]![0]));
    expect(url.searchParams.get("daily")).toBe("precipitation_sum");
    expect(url.searchParams.get("precipitation_unit")).toBe("inch");
    expect(url.searchParams.get("timezone")).toBe(LOCATION.timezone);
    expect(Number(url.searchParams.get("latitude"))).toBe(LOCATION.latitude);
    expect(Number(url.searchParams.get("longitude"))).toBe(LOCATION.longitude);
  });

  it("leaves out today and days with no data, and ends each day at local midnight", async () => {
    mockOpenMeteo({ "2026-11-14": null, "2026-11-15": 0.2, "2026-11-16": 1.4, "2026-11-17": 2 });

    const days = await fetchRecentRain(LOCATION, NOW);

    expect(days).toEqual([
      { date: "2026-11-15", inches: 0.2, endOfDay: new Date("2026-11-16T07:59:59Z") },
      { date: "2026-11-16", inches: 1.4, endOfDay: new Date("2026-11-17T07:59:59Z") },
    ]);
  });

  it("throws when Open-Meteo fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("oops", { status: 500 })),
    );

    await expect(fetchRecentRain(LOCATION, NOW)).rejects.toThrow("Open-Meteo request failed (500)");
  });
});

describe("recordRainWaterings", () => {
  beforeEach(async () => {
    await cleanupTestDB();
  });

  async function runs() {
    return getDB()
      .select({ runTime: irrigationRuns.runTime, rainDate: irrigationRuns.rainDate })
      .from(irrigationRuns)
      .orderBy(asc(irrigationRuns.runTime));
  }

  it("logs an irrigation run only for days with more than half an inch of rain", async () => {
    mockOpenMeteo({ "2026-11-14": 0.5, "2026-11-15": 0.51, "2026-11-16": 0.2, "2026-11-17": 3 });

    const recorded = await recordRainWaterings(ZIP, NOW);

    expect(recorded.map((d) => d.date)).toEqual(["2026-11-15"]);
    expect(await runs()).toEqual([{ runTime: new Date("2026-11-16T07:59:59Z"), rainDate: "2026-11-15" }]);
  });

  it("logs each rainy day once however often it runs", async () => {
    mockOpenMeteo({ "2026-11-15": 1.5, "2026-11-16": 2, "2026-11-17": 0 });

    await recordRainWaterings(ZIP, NOW);
    const second = await recordRainWaterings(ZIP, NOW);

    expect(second).toEqual([]);
    expect((await runs()).map((r) => r.rainDate)).toEqual(["2026-11-15", "2026-11-16"]);
  });

  it("leaves hand-started runs alone", async () => {
    await getDB()
      .insert(irrigationRuns)
      .values({ runTime: new Date("2026-11-16T20:00:00Z") });
    mockOpenMeteo({ "2026-11-16": 0, "2026-11-17": 0 });

    await recordRainWaterings(ZIP, NOW);

    expect(await runs()).toEqual([{ runTime: new Date("2026-11-16T20:00:00Z"), rainDate: null }]);
  });
});
