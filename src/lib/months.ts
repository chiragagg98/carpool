// Pools are for *future* purchases: you can't pledge for the month that's
// already running, and we don't take pledges more than 6 months out because
// prices and dealer appetite both move.
export const MIN_MONTHS_AHEAD = 1;
export const MAX_MONTHS_AHEAD = 6;

function monthStart(offsetFromNow: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offsetFromNow, 1));
}

const toValue = (d: Date) => d.toISOString().slice(0, 10); // YYYY-MM-01

export function getUpcomingMonths() {
  const months: { value: string; label: string }[] = [];

  for (let i = MIN_MONTHS_AHEAD; i <= MAX_MONTHS_AHEAD; i++) {
    const d = monthStart(i);
    months.push({
      value: toValue(d),
      label: new Intl.DateTimeFormat("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(d),
    });
  }

  return months;
}

// Server-side guard so a crafted request can't open a pool for the current
// month or years out. Mirrors the check in join_pool().
export function isSelectableMonth(value: string) {
  return getUpcomingMonths().some((m) => m.value === value);
}
