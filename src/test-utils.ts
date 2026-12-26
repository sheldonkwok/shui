import { sql } from "drizzle-orm";
import { vi } from "vitest";
import { getDB } from "./db.ts";
import {
  choreCompletions,
  chores,
  irrigationRuns,
  plantDelays,
  plants,
  wateringSummary,
  waterings,
} from "./schema.ts";

export async function cleanupTestDB() {
  const db = getDB();
  await db.delete(choreCompletions);
  await db.delete(chores);
  await db.delete(irrigationRuns);
  await db.delete(plantDelays);
  await db.delete(waterings);
  await db.delete(plants);
  // Reset sequences so IDs are predictable
  await db.execute(sql`ALTER SEQUENCE plants_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE waterings_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE plant_delays_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE chores_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE chore_completions_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE irrigation_runs_id_seq RESTART WITH 1`);
  await db.refreshMaterializedView(wateringSummary);
}

export async function seedPlant(name: string, location: "indoor" | "outdoor" = "indoor"): Promise<number> {
  const db = getDB();

  const result = await db.insert(plants).values({ name, location }).returning();

  return result[0]!.id;
}

export async function seedWatering(
  plantId: number,
  wateringTime: Date,
  fertilized = false,
  repot = false,
): Promise<number> {
  const db = getDB();
  const result = await db
    .insert(waterings)
    .values({
      plantId,
      wateringTime,
      fertilized,
      repot,
    })
    .returning();
  await db.refreshMaterializedView(wateringSummary);

  return result[0]!.id;
}

export async function seedDelay(plantId: number, numDays: number, dateAdded: Date) {
  const db = getDB();
  await db.insert(plantDelays).values({ plantId, numDays, dateAdded });
}

/** A test garden location, standing in for whatever GARDEN_ZIP geocodes to. */
export const TEST_GARDEN = {
  zip: "97201",
  latitude: 45.5,
  longitude: -122.69,
  timezone: "America/Los_Angeles",
};

/**
 * Stubs fetch with Open-Meteo's geocoding (TEST_GARDEN for any ZIP) and daily rain
 * totals in Pacific Standard Time, keyed by date.
 */
export function mockOpenMeteo(
  precipitation: Record<string, number | null>,
  geocodingResults = [TEST_GARDEN],
) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = new URL(String(input));
    if (url.hostname === "geocoding-api.open-meteo.com") {
      return Response.json({
        results: geocodingResults.map(({ zip, ...place }) => ({
          name: "Testville",
          postcodes: [zip],
          ...place,
        })),
      });
    }
    return Response.json({
      utc_offset_seconds: -8 * 60 * 60,
      daily: { time: Object.keys(precipitation), precipitation_sum: Object.values(precipitation) },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
