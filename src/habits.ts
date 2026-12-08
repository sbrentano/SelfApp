import { DayGoals, Entries, Habit } from './types';

/**
 * The weekdays a habit was scheduled for on a given date, as it was set up
 * then. Empty before the habit started or on/after the day it was removed.
 */
export function daysOn(habit: Habit, key: string): number[] {
  if (key < habit.start) return [];
  if (habit.end && key >= habit.end) return [];
  for (const past of habit.pastSchedules ?? []) {
    if (key < past.until) return past.days;
  }
  return habit.days;
}

/** Habits that haven't been removed, in the order the user arranged them. */
export function activeHabits(habits: Habit[]): Habit[] {
  return habits.filter((h) => !h.end);
}

function sameDays(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sortedB = [...b].sort((x, y) => x - y);
  return [...a].sort((x, y) => x - y).every((d, i) => d === sortedB[i]);
}

/**
 * Applies an edit from the goals screen, which only sees active habits, while
 * keeping history intact:
 * - a new habit starts today;
 * - a changed schedule keeps the old one for days before today;
 * - a removed habit is kept with `end` = today so past days still count it.
 * Habits created today have no history yet, so they're changed or dropped outright.
 */
export function applyHabitEdit(previous: Habit[], nextActive: Habit[], today: string): Habit[] {
  const before = new Map(previous.map((h) => [h.id, h]));
  const keptIds = new Set(nextActive.map((h) => h.id));

  const active = nextActive.map((h): Habit => {
    const old = before.get(h.id);
    if (!old) return { ...h, start: h.start && h.start <= today ? h.start : today };

    const changed = !sameDays(old.days, h.days);
    if (!changed || old.start >= today) {
      return { ...h, start: old.start, pastSchedules: old.pastSchedules };
    }
    const past = old.pastSchedules ?? [];
    // Several edits on the same day: keep the schedule that was in place before today.
    const alreadyMarkedToday = past.length > 0 && past[past.length - 1].until === today;
    return {
      ...h,
      start: old.start,
      pastSchedules: alreadyMarkedToday ? past : [...past, { until: today, days: old.days }],
    };
  });

  const removed = previous
    .filter((h) => !h.end && !keptIds.has(h.id) && h.start < today)
    .map((h): Habit => ({ ...h, end: today }));
  const retired = previous.filter((h) => h.end);

  return [...active, ...retired, ...removed];
}

/**
 * Data saved before habits had start dates: start each one on the first day
 * the app was used, so past days keep the same colors they had before.
 */
export function migrateHabits(
  habits: (Omit<Habit, 'start'> & { start?: string })[],
  entries: Entries,
  dayGoals: DayGoals,
  today: string,
): Habit[] {
  const usedDays = [...Object.keys(entries), ...Object.keys(dayGoals)].filter((k) => k <= today);
  const firstUse = usedDays.length ? usedDays.sort()[0] : today;
  return habits.map((h) => ({ ...h, start: h.start ?? firstUse }));
}
