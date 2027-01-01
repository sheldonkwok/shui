import { asc, desc, eq, isNull, max, or } from "drizzle-orm";
import { getDB } from "../db.ts";
import { choreStatus, irrigationSchedule } from "../garden-utils.ts";
import { choreCompletions, chores, irrigationRuns, plants } from "../schema.ts";
import type { ChoreWithStatus, IrrigationSummary } from "../types.ts";
import { plantExists } from "./plants.ts";

const IRRIGATION_WINDOW = 5;

export async function getIrrigationSummary(): Promise<IrrigationSummary> {
  const runs = await getDB()
    .select({ runTime: irrigationRuns.runTime })
    .from(irrigationRuns)
    .orderBy(desc(irrigationRuns.runTime))
    .limit(IRRIGATION_WINDOW);
  return irrigationSchedule(runs.map((r) => r.runTime));
}

export async function listChores(): Promise<ChoreWithStatus[]> {
  const rows = await getDB()
    .select({
      id: chores.id,
      title: chores.title,
      startMonth: chores.startMonth,
      endMonth: chores.endMonth,
      plantId: chores.plantId,
      plantName: plants.name,
      lastCompletedAt: max(choreCompletions.completedAt),
    })
    .from(chores)
    .leftJoin(plants, eq(chores.plantId, plants.id))
    .leftJoin(choreCompletions, eq(choreCompletions.choreId, chores.id))
    .where(or(isNull(chores.plantId), isNull(plants.deletedAt)))
    .groupBy(chores.id, plants.name)
    .orderBy(asc(chores.startMonth), asc(chores.id));

  return rows.map((row) => ({
    ...row,
    status: choreStatus(row.startMonth, row.endMonth, row.lastCompletedAt),
  }));
}

const STATUS_ORDER = { due: 0, done: 1, upcoming: 2 } as const;

export async function getGarden() {
  const [irrigation, chores] = await Promise.all([getIrrigationSummary(), listChores()]);
  chores.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
  return { irrigation, chores };
}

export async function logIrrigation() {
  await getDB().insert(irrigationRuns).values({});
}

export async function addChore(input: {
  title: string;
  startMonth: number;
  endMonth: number;
  plantId?: number | null | undefined;
}) {
  if (input.plantId && !(await plantExists(input.plantId))) return null;
  const [chore] = await getDB().insert(chores).values(input).returning();
  return chore!.id;
}

export async function deleteChore(choreId: number) {
  const deleted = await getDB().delete(chores).where(eq(chores.id, choreId)).returning();
  return deleted.length > 0;
}

export async function completeChore(choreId: number) {
  const [chore] = await getDB().select({ id: chores.id }).from(chores).where(eq(chores.id, choreId));
  if (!chore) return false;
  await getDB().insert(choreCompletions).values({ choreId });
  return true;
}

export async function undoChoreCompletion(choreId: number) {
  const [latest] = await getDB()
    .select({ id: choreCompletions.id })
    .from(choreCompletions)
    .where(eq(choreCompletions.choreId, choreId))
    .orderBy(desc(choreCompletions.completedAt))
    .limit(1);
  if (!latest) return false;
  await getDB().delete(choreCompletions).where(eq(choreCompletions.id, latest.id));
  return true;
}

export interface PruningWindow {
  title: string;
  startMonth: number;
  endMonth: number;
}

export async function addGardenPlant(input: { name: string; species: string; pruning: PruningWindow[] }) {
  return getDB().transaction(async (tx) => {
    const [plant] = await tx
      .insert(plants)
      .values({ name: input.name, species: input.species, location: "outdoor" })
      .returning();
    const choreIds = input.pruning.length
      ? await tx
          .insert(chores)
          .values(input.pruning.map((p) => ({ ...p, plantId: plant!.id })))
          .returning()
      : [];
    return { plantId: plant!.id, choreIds: choreIds.map((c) => c.id) };
  });
}
