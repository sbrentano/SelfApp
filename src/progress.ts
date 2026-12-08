import { DayGoals, Entries, Goal, GoalsForDate, Habit } from './types';
import { toKey, weekdayOf } from './dates';
import { daysOn } from './habits';

/**
 * Habits that were scheduled on that date (as they were set up then, so
 * later edits don't rewrite history), plus any one-off goals for that date.
 */
export function goalsForDate(key: string, habits: Habit[], dayGoals: DayGoals): Goal[] {
  const weekday = weekdayOf(key);
  return [...habits.filter((h) => daysOn(h, key).includes(weekday)), ...(dayGoals[key] ?? [])];
}

/** Fraction (0–1) of a day's goals that were completed. */
export function completion(done: string[] | undefined, goals: Goal[]): number {
  if (!goals.length || !done?.length) return 0;
  const count = goals.filter((g) => done.includes(g.id)).length;
  return count / goals.length;
}

/**
 * First day the app tracked anything: the earliest habit start, one-off goal
 * or check-off. Days before it aren't judged. Null if nothing exists yet.
 */
export function trackingStart(habits: Habit[], entries: Entries, dayGoals: DayGoals): string | null {
  const keys = [
    ...habits.map((h) => h.start),
    ...Object.keys(entries),
    ...Object.keys(dayGoals),
  ].filter(Boolean);
  return keys.length ? keys.sort()[0] : null;
}

export function isPerfect(entries: Entries, goalsFor: GoalsForDate, key: string): boolean {
  const goals = goalsFor(key);
  return goals.length > 0 && completion(entries[key], goals) === 1;
}

/**
 * Consecutive days with every goal done, ending today.
 * - If today isn't finished yet, counting starts from yesterday.
 * - A day with nothing scheduled counts as a missed day and ends the streak.
 */
export function currentStreak(entries: Entries, goalsFor: GoalsForDate): number {
  const day = new Date();
  if (!isPerfect(entries, goalsFor, toKey(day))) day.setDate(day.getDate() - 1);

  let streak = 0;
  // Ends at the first imperfect day at the latest when it reaches days before
  // any goal existed, which have no goals.
  while (isPerfect(entries, goalsFor, toKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

/** Number of perfect days in a given month (only counting up to today). */
export function perfectDaysInMonth(
  entries: Entries,
  goalsFor: GoalsForDate,
  year: number,
  month: number,
): number {
  const todayKey = toKey(new Date());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let count = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = toKey(new Date(year, month, d));
    if (key > todayKey) break;
    if (isPerfect(entries, goalsFor, key)) count++;
  }
  return count;
}
