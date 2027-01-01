import { and, asc, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { type DBExecutor, getDB } from "../db.ts";
import { speciesExists } from "../gbif.ts";
import { plantDelays, plants, wateringSummary, waterings } from "../schema.ts";
import type { PlantLocation, PlantWithStats } from "../types.ts";

const activePlant = (plantId: number) => and(eq(plants.id, plantId), isNull(plants.deletedAt));

export async function plantExists(plantId: number, db: DBExecutor = getDB()) {
  const [plant] = await db.select({ id: plants.id }).from(plants).where(activePlant(plantId));
  return plant !== undefined;
}

const delayDaysLeft = sql`
  CASE
    WHEN EXTRACT(EPOCH FROM (NOW() - ${plantDelays.dateAdded})) / 86400
         < ${plantDelays.numDays}
    THEN ${plantDelays.numDays}::numeric
         - EXTRACT(EPOCH FROM (NOW() - ${plantDelays.dateAdded})) / 86400
  END
`;

const daysUntilNextWatering = sql<number | null>`
    CASE
      WHEN ${wateringSummary.avgIntervalDays} IS NOT NULL
       AND ${wateringSummary.lastWatered} IS NOT NULL
      -- An active delay means "next watering is N days from when it was set".
      -- GREATEST skips the NULL from an expired/missing delay and never pulls
      -- the schedule earlier than it already was.
      THEN ROUND(
        GREATEST(
          ${wateringSummary.avgIntervalDays}::numeric
            - EXTRACT(EPOCH FROM (NOW() - ${wateringSummary.lastWatered})) / 86400,
          ${delayDaysLeft}
        ),
        1
      )::float
      ELSE NULL
    END
  `;

export async function listPlants(): Promise<PlantWithStats[]> {
  const rows = await getDB()
    .select({
      id: plants.id,
      name: plants.name,
      species: plants.species,
      location: plants.location,
      wateringCount: sql<number>`COALESCE(${wateringSummary.wateringCount}, 0)`,
      lastWatered: wateringSummary.lastWatered,
      avgIntervalDays: wateringSummary.avgIntervalDays,
      lastFertilized: wateringSummary.lastFertilized,
      lastRepotted: wateringSummary.lastRepotted,
      daysUntilNextWatering,
      delayDaysRemaining: sql<number | null>`CEIL(${delayDaysLeft})::integer`,
    })
    .from(plants)
    .leftJoin(wateringSummary, eq(plants.id, wateringSummary.plantId))
    .leftJoin(plantDelays, eq(plants.id, plantDelays.plantId))
    .where(isNull(plants.deletedAt))
    .orderBy(sql`${daysUntilNextWatering} ASC NULLS LAST`, asc(plants.id));

  return rows.map(({ avgIntervalDays, ...plant }) => ({
    ...plant,
    lastWatered: plant.lastWatered ? new Date(plant.lastWatered) : null,
    avgWateringIntervalDays: avgIntervalDays,
  }));
}

export async function addPlant(input: { name: string; location?: PlantLocation | undefined }) {
  const [plant] = await getDB().insert(plants).values(input).returning();
  return plant!.id;
}

export async function updatePlant(
  plantId: number,
  patch: { name?: string | undefined; location?: PlantLocation | undefined },
) {
  const updated = await getDB().update(plants).set(patch).where(activePlant(plantId)).returning();
  return updated.length > 0;
}

export async function deletePlant(plantId: number) {
  const deleted = await getDB()
    .update(plants)
    .set({ deletedAt: sql`NOW()` })
    .where(activePlant(plantId))
    .returning();
  return deleted.length > 0;
}

export async function classifyPlant(
  plantId: number,
  species: string,
): Promise<"ok" | "plant-not-found" | "species-not-found"> {
  if (!(await plantExists(plantId))) return "plant-not-found";
  if (!(await speciesExists(species))) return "species-not-found";
  const updated = await getDB().update(plants).set({ species }).where(activePlant(plantId)).returning();
  return updated.length > 0 ? "ok" : "plant-not-found";
}

export async function delayPlant(plantId: number, numDays: number) {
  const active = sql`EXTRACT(EPOCH FROM (NOW() - ${plantDelays.dateAdded})) / 86400 < ${plantDelays.numDays}`;
  return getDB().transaction(async (tx) => {
    if (!(await plantExists(plantId, tx))) return false;
    await tx
      .insert(plantDelays)
      .values({ plantId, numDays })
      .onConflictDoUpdate({
        target: plantDelays.plantId,
        set: {
          numDays: sql`CASE WHEN ${active} THEN ${plantDelays.numDays} + ${numDays} ELSE ${numDays} END`,
          dateAdded: sql`CASE WHEN ${active} THEN ${plantDelays.dateAdded} ELSE NOW() END`,
        },
      });
    return true;
  });
}

export async function waterPlant(plantId: number, fertilized: boolean) {
  return getDB().transaction(async (tx) => {
    if (!(await plantExists(plantId, tx))) return false;
    await tx.insert(waterings).values({ plantId, fertilized });
    await tx.delete(plantDelays).where(eq(plantDelays.plantId, plantId));
    await refreshWateringSummary(tx);
    return true;
  });
}

async function refreshWateringSummary(db: DBExecutor) {
  await db.refreshMaterializedView(wateringSummary);
}

export async function getWateringHistory(plantId: number, days: number) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return getDB()
    .select({
      id: waterings.id,
      wateringTime: waterings.wateringTime,
      fertilized: waterings.fertilized,
      repot: waterings.repot,
    })
    .from(waterings)
    .where(and(eq(waterings.plantId, plantId), gte(waterings.wateringTime, since)))
    .orderBy(asc(waterings.wateringTime));
}

export async function getRecentWaterings(plantId: number, limit: number) {
  return getDB()
    .select()
    .from(waterings)
    .where(eq(waterings.plantId, plantId))
    .orderBy(desc(waterings.wateringTime))
    .limit(limit);
}

const plantWatering = (plantId: number, wateringId: number) =>
  and(eq(waterings.id, wateringId), eq(waterings.plantId, plantId));

export async function updateWatering(
  plantId: number,
  wateringId: number,
  patch: { fertilized?: boolean | undefined; repot?: boolean | undefined },
) {
  return getDB().transaction(async (tx) => {
    const updated = await tx
      .update(waterings)
      .set(patch)
      .where(plantWatering(plantId, wateringId))
      .returning();
    if (updated.length === 0) return false;
    await refreshWateringSummary(tx);
    return true;
  });
}

export async function deleteWatering(plantId: number, wateringId: number) {
  return getDB().transaction(async (tx) => {
    const deleted = await tx.delete(waterings).where(plantWatering(plantId, wateringId)).returning();
    if (deleted.length === 0) return false;
    await refreshWateringSummary(tx);
    return true;
  });
}
