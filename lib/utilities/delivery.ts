const IST_TIMEZONE = "Asia/Kolkata";

export function addDays(baseDate: Date, days: number): Date {
  const copy = new Date(baseDate.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatDeliveryDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: IST_TIMEZONE,
  }).format(date);
}

export function getExpectedDeliveryRange(baseDateInput?: string | Date): {
  earliestDate: string;
  latestDate: string;
  label: string;
  shortLabel: string;
} {
  const base =
    baseDateInput instanceof Date
      ? baseDateInput
      : baseDateInput
        ? new Date(baseDateInput)
        : new Date();

  const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
  const earliest = addDays(safeBase, 5);
  const latest = addDays(safeBase, 6);

  const earliestDate = formatDeliveryDate(earliest);
  const latestDate = formatDeliveryDate(latest);

  return {
    earliestDate,
    latestDate,
    label: `${earliestDate} – ${latestDate} (5–6 days)`,
    shortLabel: `${earliestDate} – ${latestDate}`,
  };
}
