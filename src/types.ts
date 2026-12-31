import type { ChoreStatus } from "./garden-utils.ts";

export type PlantLocation = "indoor" | "outdoor";

export interface PlantWithStats {
  id: number;
  name: string;
  species: string | null;
  location: PlantLocation;
  wateringCount: number;
  lastWatered: Date | null;
  lastFertilized: Date | null;
  lastRepotted: Date | null;
  avgWateringIntervalDays: number | null;
  daysUntilNextWatering: number | null;
  delayDaysRemaining: number | null;
}

export interface WateringEntry {
  id: number;
  wateringTime: string;
  fertilized: boolean;
  repot: boolean;
}

export interface IrrigationSummary {
  lastRun: Date | null;
  avgIntervalDays: number | null;
  daysUntilNextRun: number | null;
}

export interface ChoreWithStatus {
  id: number;
  title: string;
  startMonth: number;
  endMonth: number;
  plantId: number | null;
  plantName: string | null;
  lastCompletedAt: Date | null;
  status: ChoreStatus;
}
