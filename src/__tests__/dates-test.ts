import { describeDays, fromKey, monthGrid, toKey, weekdayOf } from '../dates';

describe('date keys', () => {
  it('round-trips a local date', () => {
    expect(toKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toKey(fromKey('2026-12-31'))).toBe('2026-12-31');
  });

  it('gives the weekday, Sunday = 0', () => {
    expect(weekdayOf('2026-12-06')).toBe(0);
    expect(weekdayOf('2026-12-08')).toBe(2);
  });
});

describe('describeDays', () => {
  it.each([
    [[0, 1, 2, 3, 4, 5, 6], 'Every day'],
    [[5, 1, 2, 3, 4], 'Weekdays'],
    [[6, 0], 'Weekends'],
    [[1, 2, 3, 4, 5, 6], 'Every day except Sun'],
    [[5, 1, 3], 'Mon, Wed, Fri'],
  ])('%j -> %s', (days, label) => {
    expect(describeDays(days)).toBe(label);
  });
});

describe('monthGrid', () => {
  it('pads to whole weeks starting on Sunday', () => {
    const cells = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(cells.length % 7).toBe(0);
    expect(cells.slice(0, 2)).toEqual([null, null]);
    expect(cells[2]?.getDate()).toBe(1);
    expect(cells.filter(Boolean)).toHaveLength(31);
  });
});
