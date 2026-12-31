export type ChoreStatus = "due" | "done" | "upcoming";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 24 * 60 * 60 * 1000;

export function monthName(month: number): string {
  return MONTHS[month - 1] ?? "";
}

export function formatMonthRange(startMonth: number, endMonth: number): string {
  if (startMonth === endMonth) return monthName(startMonth);
  return `${monthName(startMonth)}–${monthName(endMonth)}`;
}

export function inSeason(month: number, startMonth: number, endMonth: number): boolean {
  if (startMonth <= endMonth) return month >= startMonth && month <= endMonth;
  return month >= startMonth || month <= endMonth;
}

export function seasonStart(startMonth: number, endMonth: number, now: Date = new Date()): Date | null {
  const month = now.getMonth() + 1;
  if (!inSeason(month, startMonth, endMonth)) return null;
  const year = month >= startMonth ? now.getFullYear() : now.getFullYear() - 1;
  return new Date(year, startMonth - 1, 1);
}

export function choreStatus(
  startMonth: number,
  endMonth: number,
  lastCompletedAt: Date | null,
  now: Date = new Date(),
): ChoreStatus {
  const start = seasonStart(startMonth, endMonth, now);
  if (!start) return "upcoming";
  return lastCompletedAt && lastCompletedAt >= start ? "done" : "due";
}

export function irrigationSchedule(runTimes: Date[], now: Date = new Date()) {
  const lastRun = runTimes[0] ?? null;
  if (runTimes.length < 2) return { lastRun, avgIntervalDays: null, daysUntilNextRun: null };
  const oldest = runTimes[runTimes.length - 1]!;
  const avgIntervalDays =
    Math.round(((lastRun!.getTime() - oldest.getTime()) / (runTimes.length - 1) / DAY_MS) * 10) / 10;
  const daysUntilNextRun =
    Math.round((avgIntervalDays - (now.getTime() - lastRun!.getTime()) / DAY_MS) * 10) / 10;
  return { lastRun, avgIntervalDays, daysUntilNextRun };
}
