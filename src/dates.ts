export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Local-time date key, e.g. "2026-12-02". Sorts correctly as a string. */
export function toKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Day of the week for a date key: 0 = Sunday … 6 = Saturday. */
export function weekdayOf(key: string): number {
  return fromKey(key).getDay();
}

export function formatLong(key: string): string {
  return fromKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/** Human-readable schedule, e.g. "Every day", "Weekdays", "Mon, Wed, Fri". */
export function describeDays(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const same = (target: number[]) =>
    sorted.length === target.length && sorted.every((d, i) => d === target[i]);

  if (sorted.length === 7) return 'Every day';
  if (same([1, 2, 3, 4, 5])) return 'Weekdays';
  if (same([0, 6])) return 'Weekends';
  if (sorted.length === 6) {
    const missing = [0, 1, 2, 3, 4, 5, 6].find((d) => !sorted.includes(d))!;
    return `Every day except ${WEEKDAY_NAMES[missing]}`;
  }
  return sorted.map((d) => WEEKDAY_NAMES[d]).join(', ');
}

/**
 * Cells for a month grid with weeks starting on Sunday.
 * `null` entries are blank cells before the 1st / after the last day.
 */
export function monthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array(first.getDay()).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
