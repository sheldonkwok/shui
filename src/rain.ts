import { type DBExecutor, getDB } from "./db.ts";
import { irrigationRuns } from "./schema.ts";

/** A day with more rain than this waters the garden, so it counts as an irrigation run. */
export const RAIN_WATERING_INCHES = 0.5;

/**
 * Days back the check looks, so a day is still logged if a scheduled check is skipped
 * or late. Days already logged are skipped by the unique `rain_date`.
 */
const LOOKBACK_DAYS = 3;

const OPEN_METEO_API = "https://api.open-meteo.com/v1/forecast";
const OPEN_METEO_GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const REQUEST_TIMEOUT_MS = 10_000;

export interface GardenLocation {
  latitude: number;
  longitude: number;
  /** IANA timezone, e.g. America/Los_Angeles. Rain days are counted in it. */
  timezone: string;
}

export interface RainDay {
  /** YYYY-MM-DD, local to the garden. */
  date: string;
  inches: number;
  /** End of that day in the garden's timezone, used as the irrigation run time. */
  endOfDay: Date;
}

interface GeocodingResponse {
  results?: (GardenLocation & { postcodes?: string[] })[];
}

interface OpenMeteoDaily {
  utc_offset_seconds: number;
  daily: { time: string[]; precipitation_sum: (number | null)[] };
}

async function getJson<T>(url: string, name: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${name} request failed (${res.status})`);
  return (await res.json()) as T;
}

/** Where a US ZIP code is, from Open-Meteo's geocoding (it searches postal codes too). */
export async function locateZip(zip: string): Promise<GardenLocation> {
  const params = new URLSearchParams({ name: zip, countryCode: "US", count: "10" });
  const body = await getJson<GeocodingResponse>(
    `${OPEN_METEO_GEOCODING_API}?${params}`,
    "Open-Meteo geocoding",
  );
  const results = body.results ?? [];
  // Prefer a place that lists this ZIP among its postcodes over a fuzzy name match.
  const place = results.find((r) => r.postcodes?.includes(zip)) ?? results[0];
  if (!place) throw new Error(`No location found for ZIP code ${zip}`);
  return { latitude: place.latitude, longitude: place.longitude, timezone: place.timezone };
}

/** Today's date (YYYY-MM-DD) in `timezone`. */
function localToday(now: Date, timezone: string): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
}

/** Rain totals for the last few full days at `location`, oldest first. Today is left out since it isn't over. */
export async function fetchRecentRain(location: GardenLocation, now: Date = new Date()): Promise<RainDay[]> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    daily: "precipitation_sum",
    precipitation_unit: "inch",
    timezone: location.timezone,
    past_days: String(LOOKBACK_DAYS),
    forecast_days: "1",
  });
  const body = await getJson<OpenMeteoDaily>(`${OPEN_METEO_API}?${params}`, "Open-Meteo");

  const today = localToday(now, location.timezone);
  const offsetMs = body.utc_offset_seconds * 1000;
  return body.daily.time.flatMap((date, i) => {
    const inches = body.daily.precipitation_sum[i];
    if (date >= today || inches == null) return [];
    const [year, month, day] = date.split("-").map(Number) as [number, number, number];
    const endOfDay = new Date(Date.UTC(year, month - 1, day, 23, 59, 59) - offsetMs);
    return [{ date, inches, endOfDay }];
  });
}

/**
 * Logs an irrigation run for each recent day with more than half an inch of rain at
 * the garden's ZIP code, once per day however often it runs. Returns the days newly logged.
 */
export async function recordRainWaterings(
  zip: string,
  now: Date = new Date(),
  db: DBExecutor = getDB(),
): Promise<RainDay[]> {
  const days = await fetchRecentRain(await locateZip(zip), now);
  const recorded: RainDay[] = [];
  for (const day of days) {
    if (day.inches <= RAIN_WATERING_INCHES) continue;
    const inserted = await db
      .insert(irrigationRuns)
      .values({ runTime: day.endOfDay, rainDate: day.date })
      .onConflictDoNothing({ target: irrigationRuns.rainDate })
      .returning();
    if (inserted.length > 0) recorded.push(day);
  }
  return recorded;
}
