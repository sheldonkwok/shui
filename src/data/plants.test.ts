import { beforeEach, describe, expect, it } from "vitest";
import { cleanupTestDB, seedDelay, seedPlant, seedWatering } from "../test-utils.ts";
import { listPlants } from "./plants.ts";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date();
const time = now.getTime();

beforeEach(async () => {
  await cleanupTestDB();
});

describe("listPlants - watering intervals", () => {
  it("should return 7 days for 3 waterings separated by 7 days each", async () => {
    const plantId = await seedPlant("Test Plant");
    const sevenDaysAgo = new Date(time - 7 * DAY);
    const fourteenDaysAgo = new Date(time - 14 * DAY);

    await seedWatering(plantId, now);
    await seedWatering(plantId, sevenDaysAgo);
    await seedWatering(plantId, fourteenDaysAgo);

    const result = await listPlants();

    expect(result[0]?.avgWateringIntervalDays).toBe(7);
  });

  it("should return null for plants with fewer than 2 waterings", async () => {
    const plantId = await seedPlant("Single Watering Plant");
    await seedWatering(plantId, now);

    const result = await listPlants();

    expect(result[0]?.avgWateringIntervalDays).toBeNull();
  });

  it("should return null for plants with no waterings", async () => {
    await seedPlant("Never Watered Plant");

    const result = await listPlants();

    expect(result[0]?.avgWateringIntervalDays).toBeNull();
  });

  it("should handle multiple plants separately", async () => {
    const plant1Id = await seedPlant("Plant 1");
    const plant2Id = await seedPlant("Plant 2");

    const plant1Day7 = new Date(time - 7 * DAY);
    const plant1Day14 = new Date(time - 14 * DAY);
    const plant2Day3 = new Date(time - 3 * DAY);
    const plant2Day6 = new Date(time - 6 * DAY);

    await seedWatering(plant1Id, now);
    await seedWatering(plant1Id, plant1Day7);
    await seedWatering(plant1Id, plant1Day14);
    await seedWatering(plant2Id, now);
    await seedWatering(plant2Id, plant2Day3);
    await seedWatering(plant2Id, plant2Day6);

    const result = await listPlants();

    const plant1 = result.find((p) => p.id === plant1Id);
    const plant2 = result.find((p) => p.id === plant2Id);

    expect(plant1?.avgWateringIntervalDays).toBe(7);
    expect(plant2?.avgWateringIntervalDays).toBe(3);
  });

  it("should only use the 5 most recent waterings", async () => {
    const plantId = await seedPlant("Frequent Watering Plant");

    await seedWatering(plantId, now);
    await seedWatering(plantId, new Date(time - 2 * DAY));
    await seedWatering(plantId, new Date(time - 4 * DAY));
    await seedWatering(plantId, new Date(time - 6 * DAY));
    await seedWatering(plantId, new Date(time - 8 * DAY));
    await seedWatering(plantId, new Date(time - 100 * DAY));

    const result = await listPlants();

    expect(result[0]?.avgWateringIntervalDays).toBe(2);
  });

  it("should round to 1 decimal place", async () => {
    const plantId = await seedPlant("Decimal Plant");

    await seedWatering(plantId, now);
    await seedWatering(plantId, new Date(time - 3.5 * DAY));
    await seedWatering(plantId, new Date(time - 7 * DAY));

    const result = await listPlants();

    expect(result[0]?.avgWateringIntervalDays).toBe(3.5);
  });
});

describe("listPlants - fertilizing and repotting history", () => {
  it("should return null lastFertilized when no waterings are fertilized", async () => {
    const plantId = await seedPlant("Unfertilized Plant");

    await seedWatering(plantId, now);
    await seedWatering(plantId, new Date(time - 7 * DAY));

    const result = await listPlants();

    expect(result[0]?.lastFertilized).toBeNull();
  });

  it("should return the most recent fertilized date as lastFertilized", async () => {
    const plantId = await seedPlant("Fertilized Plant");
    const sevenDaysAgo = new Date(time - 7 * DAY);

    await seedWatering(plantId, now);
    await seedWatering(plantId, sevenDaysAgo, true);
    await seedWatering(plantId, new Date(time - 14 * DAY), true);

    const result = await listPlants();

    expect(result[0]?.lastFertilized).toEqual(sevenDaysAgo);
  });

  it("should return null lastRepotted when no watering is a repot", async () => {
    const plantId = await seedPlant("Never Repotted Plant");

    await seedWatering(plantId, now);
    await seedWatering(plantId, new Date(time - 7 * DAY));

    const result = await listPlants();

    expect(result[0]?.lastRepotted).toBeNull();
  });

  it("should report lastRepotted from outside the 5-most-recent-waterings window", async () => {
    const plantId = await seedPlant("Repotted Plant");
    const longAgo = new Date(time - 100 * DAY);

    await seedWatering(plantId, now);
    await seedWatering(plantId, new Date(time - 2 * DAY));
    await seedWatering(plantId, new Date(time - 4 * DAY));
    await seedWatering(plantId, new Date(time - 6 * DAY));
    await seedWatering(plantId, new Date(time - 8 * DAY));
    await seedWatering(plantId, longAgo, false, true);

    const result = await listPlants();

    expect(result[0]?.lastRepotted).toEqual(longAgo);
    expect(result[0]?.avgWateringIntervalDays).toBe(2);
  });

  it("should handle waterings less than 1 day apart", async () => {
    const plantId = await seedPlant("Frequently Watered Plant");
    const halfDayAgo = new Date(time - 0.5 * DAY);
    const oneDayAgo = new Date(time - 1 * DAY);

    await seedWatering(plantId, now);
    await seedWatering(plantId, halfDayAgo);
    await seedWatering(plantId, oneDayAgo);

    const result = await listPlants();

    expect(result[0]?.avgWateringIntervalDays).toBe(0.5);
  });
});

describe("listPlants - watering delays", () => {
  it("should push the next watering to N days from when the delay was set", async () => {
    const plantId = await seedPlant("Delayed Plant");
    await seedWatering(plantId, new Date(time - 6 * DAY));
    await seedWatering(plantId, new Date(time - 13 * DAY));
    await seedDelay(plantId, 3, now);

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(3);
  });

  it("should delay an overdue plant by the full delay rather than offsetting its overdue days", async () => {
    const plantId = await seedPlant("Overdue Delayed Plant");
    await seedWatering(plantId, new Date(time - 10 * DAY));
    await seedWatering(plantId, new Date(time - 17 * DAY));
    await seedDelay(plantId, 5, now);

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(5);
  });

  it("should count down an active delay as days pass", async () => {
    const plantId = await seedPlant("Counting Down Plant");
    await seedWatering(plantId, new Date(time - 10 * DAY));
    await seedWatering(plantId, new Date(time - 17 * DAY));
    await seedDelay(plantId, 5, new Date(time - 2 * DAY));

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(3);
    expect(result[0]?.delayDaysRemaining).toBe(3);
  });

  it("should not let a delay pull the schedule earlier", async () => {
    const plantId = await seedPlant("Not Due Plant");
    await seedWatering(plantId, now);
    await seedWatering(plantId, new Date(time - 7 * DAY));
    await seedDelay(plantId, 2, now);

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(7);
  });

  it("should fall back to the overdue schedule once the delay expires", async () => {
    const plantId = await seedPlant("Expired Overdue Plant");
    await seedWatering(plantId, new Date(time - 10 * DAY));
    await seedWatering(plantId, new Date(time - 17 * DAY));
    await seedDelay(plantId, 2, new Date(time - 2 * DAY));

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(-3);
  });

  it("should not use the delay when calendar days elapsed exceeds the delay", async () => {
    const plantId = await seedPlant("Expired Delay Plant");
    await seedWatering(plantId, new Date(time - 6 * DAY));
    await seedWatering(plantId, new Date(time - 13 * DAY));
    await seedDelay(plantId, 3, new Date(time - 4 * DAY));

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(1);
    expect(result[0]?.delayDaysRemaining).toBeNull();
  });

  it("should not use the delay when calendar days elapsed equals the delay", async () => {
    const plantId = await seedPlant("Exactly Expired Delay Plant");
    await seedWatering(plantId, new Date(time - 6 * DAY));
    await seedWatering(plantId, new Date(time - 13 * DAY));
    await seedDelay(plantId, 3, new Date(time - 3 * DAY));

    const result = await listPlants();

    expect(result[0]?.daysUntilNextWatering).toBe(1);
  });
});

describe("listPlants - ordering", () => {
  it("should sort plants by daysUntilNextWatering ascending with plants lacking data last", async () => {
    const neverWateredId = await seedPlant("Never Watered");
    const nearId = await seedPlant("Near");
    const overdueId = await seedPlant("Overdue");
    const closestId = await seedPlant("Closest");

    await seedWatering(overdueId, new Date(time - 10 * DAY));
    await seedWatering(overdueId, new Date(time - 17 * DAY));

    await seedWatering(closestId, new Date(time - 3 * DAY));
    await seedWatering(closestId, new Date(time - 10 * DAY));

    await seedWatering(nearId, new Date(time - 6 * DAY));
    await seedWatering(nearId, new Date(time - 13 * DAY));

    const result = await listPlants();

    expect(result.map((p) => p.id)).toEqual([overdueId, nearId, closestId, neverWateredId]);
    expect(result.at(-1)?.daysUntilNextWatering).toBeNull();
  });
});
