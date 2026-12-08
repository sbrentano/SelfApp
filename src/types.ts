export type Goal = {
  id: string;
  name: string;
  emoji: string;
};

/** A goal that repeats on certain days of the week (0 = Sunday … 6 = Saturday). */
export type Habit = Goal & {
  /** The current schedule. */
  days: number[];
  /** First day ("YYYY-MM-DD") the habit counts toward progress. */
  start: string;
  /** Set when the habit is removed: it counts only on days before this one. */
  end?: string;
  /**
   * Earlier schedules, oldest first. Each one applies to days before `until`
   * that aren't covered by an earlier entry, so changing a schedule never
   * rewrites past days.
   */
  pastSchedules?: { until: string; days: number[] }[];
};

/** Maps a date key ("YYYY-MM-DD") to the ids of the goals completed that day. */
export type Entries = Record<string, string[]>;

/** One-off goals added for a single day, keyed by date ("YYYY-MM-DD"). */
export type DayGoals = Record<string, Goal[]>;

/** Returns every goal that applies to a given date key. */
export type GoalsForDate = (key: string) => Goal[];
