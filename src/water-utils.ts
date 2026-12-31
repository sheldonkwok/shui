export function getExpectedDayRatio(
  daysUntilNextWatering: number | null,
  avgWateringIntervalDays: number | null,
): number {
  if (daysUntilNextWatering === null || avgWateringIntervalDays === null || avgWateringIntervalDays <= 0) {
    return 0;
  }
  const elapsedRatio = (avgWateringIntervalDays - daysUntilNextWatering) / avgWateringIntervalDays;
  return Math.min(Math.max(elapsedRatio, 0), 1);
}
