import { activeHabits, applyHabitEdit, daysOn, migrateHabits } from '../habits';
import { Habit } from '../types';

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];

const habit = (overrides: Partial<Habit> = {}): Habit => ({
  id: 'gym',
  name: 'Gym',
  emoji: '🏋️',
  days: EVERY_DAY,
  start: '2026-11-01',
  ...overrides,
});

describe('daysOn', () => {
  it('is empty before the habit started', () => {
    expect(daysOn(habit(), '2026-10-31')).toEqual([]);
    expect(daysOn(habit(), '2026-11-01')).toEqual(EVERY_DAY);
  });

  it('is empty from the day the habit was removed', () => {
    const removed = habit({ end: '2026-12-08' });
    expect(daysOn(removed, '2026-12-07')).toEqual(EVERY_DAY);
    expect(daysOn(removed, '2026-12-08')).toEqual([]);
  });

  it('uses the schedule that was in place on that date', () => {
    const h = habit({
      days: [1],
      pastSchedules: [
        { until: '2026-11-10', days: EVERY_DAY },
        { until: '2026-11-20', days: WEEKDAYS },
      ],
    });
    expect(daysOn(h, '2026-11-09')).toEqual(EVERY_DAY);
    expect(daysOn(h, '2026-11-10')).toEqual(WEEKDAYS);
    expect(daysOn(h, '2026-11-19')).toEqual(WEEKDAYS);
    expect(daysOn(h, '2026-11-20')).toEqual([1]);
  });
});

describe('applyHabitEdit', () => {
  const today = '2026-12-08';

  it('starts a new habit today', () => {
    const added = habit({ id: 'read', start: '' });
    const [, read] = applyHabitEdit([habit()], [habit(), added], today);
    expect(read.start).toBe(today);
  });

  it('keeps the old schedule for days before today', () => {
    const [gym] = applyHabitEdit([habit()], [habit({ days: WEEKDAYS })], today);
    expect(gym.days).toEqual(WEEKDAYS);
    expect(gym.pastSchedules).toEqual([{ until: today, days: EVERY_DAY }]);
  });

  it('records only the original schedule when edited twice in one day', () => {
    const once = applyHabitEdit([habit()], [habit({ days: WEEKDAYS })], today);
    const twice = applyHabitEdit(once, [{ ...once[0], days: [1] }], today);
    expect(twice[0].days).toEqual([1]);
    expect(twice[0].pastSchedules).toEqual([{ until: today, days: EVERY_DAY }]);
  });

  it('treats reordering the same days as no change', () => {
    const [gym] = applyHabitEdit(
      [habit({ days: [1, 3] })],
      [habit({ days: [3, 1] })],
      today,
    );
    expect(gym.pastSchedules).toBeUndefined();
  });

  it('changes a habit created today without adding history', () => {
    const fresh = habit({ start: today });
    const [gym] = applyHabitEdit([fresh], [{ ...fresh, days: WEEKDAYS }], today);
    expect(gym.pastSchedules).toBeUndefined();
  });

  it('keeps a removed habit with an end date', () => {
    const result = applyHabitEdit([habit()], [], today);
    expect(result).toEqual([habit({ end: today })]);
    expect(activeHabits(result)).toEqual([]);
  });

  it('drops a habit removed on the day it was created', () => {
    expect(applyHabitEdit([habit({ start: today })], [], today)).toEqual([]);
  });

  it('keeps previously removed habits and the new order of active ones', () => {
    const old = habit({ id: 'old', end: '2026-11-15' });
    const a = habit({ id: 'a' });
    const b = habit({ id: 'b' });
    const result = applyHabitEdit([a, old, b], [b, a], today);
    expect(result.map((h) => h.id)).toEqual(['b', 'a', 'old']);
  });
});

describe('migrateHabits', () => {
  const today = '2026-12-08';

  it('starts old habits on the first day the app was used', () => {
    const [gym] = migrateHabits(
      [{ id: 'gym', name: 'Gym', emoji: '🏋️', days: EVERY_DAY }],
      { '2026-11-20': ['gym'], '2026-11-05': [] },
      { '2026-11-12': [] },
      today,
    );
    expect(gym.start).toBe('2026-11-05');
  });

  it('starts today when nothing has been saved', () => {
    const [gym] = migrateHabits([{ id: 'gym', name: 'Gym', emoji: '🏋️', days: EVERY_DAY }], {}, {}, today);
    expect(gym.start).toBe(today);
  });

  it('leaves habits that already have a start date alone', () => {
    const [gym] = migrateHabits([habit({ start: '2026-11-30' })], { '2026-11-01': ['gym'] }, {}, today);
    expect(gym.start).toBe('2026-11-30');
  });

  it('ignores dates after today', () => {
    const [gym] = migrateHabits(
      [{ id: 'gym', name: 'Gym', emoji: '🏋️', days: EVERY_DAY }],
      {},
      { '2026-12-25': [] },
      today,
    );
    expect(gym.start).toBe(today);
  });
});
