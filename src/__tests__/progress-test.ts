import { applyHabitEdit } from '../habits';
import {
  completion,
  currentStreak,
  goalsForDate,
  perfectDaysInMonth,
  trackingStart,
} from '../progress';
import { DayGoals, Entries, Habit } from '../types';

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const TODAY = '2026-12-08'; // a Tuesday

const gym: Habit = { id: 'gym', name: 'Gym', emoji: '🏋️', days: EVERY_DAY, start: '2026-12-01' };

// Gym done every day from Dec 1 to Dec 7.
const entries: Entries = Object.fromEntries(
  [1, 2, 3, 4, 5, 6, 7].map((d) => [`2026-12-0${d}`, ['gym']]),
);

const goalsFor = (habits: Habit[], dayGoals: DayGoals = {}) => (key: string) =>
  goalsForDate(key, habits, dayGoals);

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 11, 8, 9, 0)); // Dec 8, 9 AM local
});

afterEach(() => {
  jest.useRealTimers();
});

describe('editing goals does not rewrite history', () => {
  it('adding a goal today keeps past days perfect', () => {
    const read: Habit = { id: 'read', name: 'Read', emoji: '📚', days: EVERY_DAY, start: '' };
    const habits = applyHabitEdit([gym], [gym, read], TODAY);

    expect(completion(entries['2026-12-07'], goalsFor(habits)('2026-12-07'))).toBe(1);
    expect(currentStreak(entries, goalsFor(habits))).toBe(7);
  });

  it('removing a goal keeps it on the days it was tracked', () => {
    const habits = applyHabitEdit([gym], [], TODAY);

    expect(goalsFor(habits)('2026-12-07').map((g) => g.id)).toEqual(['gym']);
    expect(goalsFor(habits)(TODAY)).toEqual([]);
  });

  it('changing a schedule keeps the old one for past days', () => {
    const weekdaysOnly = applyHabitEdit([gym], [{ ...gym, days: [1, 2, 3, 4, 5] }], TODAY);

    // Sunday Dec 6 was scheduled under the old every-day schedule.
    expect(goalsFor(weekdaysOnly)('2026-12-06').map((g) => g.id)).toEqual(['gym']);
    // Sunday Dec 13 uses the new schedule.
    expect(goalsFor(weekdaysOnly)('2026-12-13')).toEqual([]);
  });
});

describe('goalsForDate', () => {
  it('includes one-off goals for that date', () => {
    const dayGoals: DayGoals = { [TODAY]: [{ id: 'x', name: 'Call mom', emoji: '📞' }] };
    expect(goalsFor([gym], dayGoals)(TODAY).map((g) => g.id)).toEqual(['gym', 'x']);
  });

  it('has nothing before the habit started', () => {
    expect(goalsFor([gym])('2026-11-30')).toEqual([]);
  });
});

describe('completion', () => {
  const two = [gym, { ...gym, id: 'read' }];

  it('is the share of goals done', () => {
    expect(completion(['gym'], two)).toBe(0.5);
    expect(completion(['gym', 'read'], two)).toBe(1);
  });

  it('is 0 with no goals or nothing done', () => {
    expect(completion(['gym'], [])).toBe(0);
    expect(completion(undefined, two)).toBe(0);
  });
});

describe('currentStreak', () => {
  it('counts from yesterday when today is not finished', () => {
    expect(currentStreak(entries, goalsFor([gym]))).toBe(7);
  });

  it('includes today once it is finished', () => {
    expect(currentStreak({ ...entries, [TODAY]: ['gym'] }, goalsFor([gym]))).toBe(8);
  });

  it('stops at a missed day', () => {
    const missed = { ...entries };
    delete missed['2026-12-05'];
    expect(currentStreak(missed, goalsFor([gym]))).toBe(2);
  });

  it('breaks on a day with nothing scheduled', () => {
    const weekdayGym: Habit = { ...gym, days: [1, 2, 3, 4, 5] }; // Dec 5–6 are the weekend
    const weekdayEntries = { ...entries };
    delete weekdayEntries['2026-12-05'];
    delete weekdayEntries['2026-12-06'];
    // Only Monday Dec 7 counts: Sunday Dec 6 had nothing scheduled.
    expect(currentStreak(weekdayEntries, goalsFor([weekdayGym]))).toBe(1);
  });

  it('stops at the day tracking started', () => {
    expect(currentStreak(entries, goalsFor([gym]))).toBe(7); // Dec 1–7, nothing before
  });
});

describe('trackingStart', () => {
  it('is the earliest habit start, check-off or one-off goal', () => {
    const early: DayGoals = { '2026-11-20': [{ id: 'x', name: 'Call mom', emoji: '📞' }] };
    expect(trackingStart([gym], entries, {})).toBe('2026-12-01');
    expect(trackingStart([gym], entries, early)).toBe('2026-11-20');
  });

  it('is null when nothing is tracked yet', () => {
    expect(trackingStart([], {}, {})).toBeNull();
  });
});

describe('perfectDaysInMonth', () => {
  it('counts perfect days up to today', () => {
    expect(perfectDaysInMonth(entries, goalsFor([gym]), 2026, 11)).toBe(7);
  });

  it('is 0 for a month before any habits', () => {
    expect(perfectDaysInMonth(entries, goalsFor([gym]), 2026, 10)).toBe(0);
  });
});
