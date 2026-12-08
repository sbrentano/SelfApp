import AsyncStorage from '@react-native-async-storage/async-storage';
import { DayGoals, Entries, Habit } from './types';
import { toKey } from './dates';
import { migrateHabits } from './habits';

const HABITS_KEY = '@daily-progress/habits';
const ENTRIES_KEY = '@daily-progress/entries';
const DAY_GOALS_KEY = '@daily-progress/day-goals';
const LAST_WELCOME_KEY = '@daily-progress/last-welcome';

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** Starter goals for a fresh install, counting from `start`. */
export function defaultHabits(start: string): Habit[] {
  return [
    { id: 'gym', name: 'Went to the gym', emoji: '🏋️', days: [1, 2, 3, 4, 5, 6], start },
    { id: 'homework', name: '30+ min of homework', emoji: '📚', days: ALL_DAYS, start },
    { id: 'extracurricular', name: '1+ hr of extracurricular work', emoji: '🎯', days: ALL_DAYS, start },
  ];
}

export type SavedData = {
  habits: Habit[];
  entries: Entries;
  dayGoals: DayGoals;
  /** Date key of the last day the welcome screen was shown, or null. */
  lastWelcome: string | null;
};

const parse = <T,>(json: string | null, fallback: T): T => (json ? JSON.parse(json) : fallback);

export async function loadData(): Promise<SavedData> {
  try {
    const [habitsJson, entriesJson, dayGoalsJson, lastWelcome] = await Promise.all([
      AsyncStorage.getItem(HABITS_KEY),
      AsyncStorage.getItem(ENTRIES_KEY),
      AsyncStorage.getItem(DAY_GOALS_KEY),
      AsyncStorage.getItem(LAST_WELCOME_KEY),
    ]);
    const today = toKey(new Date());
    const entries = parse<Entries>(entriesJson, {});
    const dayGoals = parse<DayGoals>(dayGoalsJson, {});
    const saved = parse<Habit[]>(habitsJson, defaultHabits(today)).map((h) => ({
      ...h,
      // Habits saved before schedules existed had no `days`: treat them as every day.
      days: Array.isArray(h.days) && h.days.length ? h.days : ALL_DAYS,
    }));
    // Habits saved before start dates existed get one here.
    const habits = migrateHabits(saved, entries, dayGoals, today);
    return { habits, entries, dayGoals, lastWelcome };
  } catch (e) {
    console.warn('Failed to load saved data', e);
    return {
      habits: defaultHabits(toKey(new Date())),
      entries: {},
      dayGoals: {},
      lastWelcome: null,
    };
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export async function saveEntries(entries: Entries): Promise<void> {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

export async function saveDayGoals(dayGoals: DayGoals): Promise<void> {
  await AsyncStorage.setItem(DAY_GOALS_KEY, JSON.stringify(dayGoals));
}

export async function saveLastWelcome(dateKey: string): Promise<void> {
  await AsyncStorage.setItem(LAST_WELCOME_KEY, dateKey);
}

/** Short random id for new goals. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
