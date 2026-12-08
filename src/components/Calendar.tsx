import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Entries, GoalsForDate } from '../types';
import { MONTHS, WEEKDAYS, monthGrid, toKey } from '../dates';
import { completion } from '../progress';
import { colors, progressColor, progressTextColor } from '../theme';

type Props = {
  year: number;
  month: number;
  goalsFor: GoalsForDate;
  entries: Entries;
  /** First tracked day; earlier days stay neutral. Null if nothing is tracked yet. */
  trackingStart: string | null;
  onSelectDay: (key: string) => void;
  onPrev: () => void;
  onNext: () => void;
  canGoNext: boolean;
};

export default function Calendar({
  year,
  month,
  goalsFor,
  entries,
  trackingStart,
  onSelectDay,
  onPrev,
  onNext,
  canGoNext,
}: Props) {
  const todayKey = toKey(new Date());
  const cells = monthGrid(year, month);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable onPress={onPrev} hitSlop={16} accessibilityLabel="Previous month">
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Text style={styles.title}>
          {MONTHS[month]} {year}
        </Text>
        <Pressable
          onPress={onNext}
          disabled={!canGoNext}
          hitSlop={16}
          accessibilityLabel="Next month"
        >
          <Text style={[styles.arrow, !canGoNext && styles.arrowDisabled]}>›</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((d, i) => (
          <View key={`wd-${i}`} style={styles.cell}>
            <Text style={styles.weekday}>{d}</Text>
          </View>
        ))}

        {cells.map((date, i) => {
          if (!date) return <View key={`blank-${i}`} style={styles.cell} />;

          const key = toKey(date);
          const isFuture = key > todayKey;
          const isToday = key === todayKey;
          const goals = goalsFor(key);
          const notTracked = !trackingStart || key < trackingStart;
          const fraction = completion(entries[key], goals);
          // Stays neutral when there's nothing to judge yet: future days, days
          // before tracking started, and today until something is checked off.
          // Any other day with nothing done is red, even if nothing was scheduled.
          const neutral = isFuture || notTracked || (isToday && fraction === 0);

          return (
            <View key={key} style={styles.cell}>
              <Pressable
                disabled={isFuture}
                onPress={() => onSelectDay(key)}
                accessibilityLabel={`${MONTHS[month]} ${date.getDate()}, ${
                  notTracked ? 'not tracked' : `${Math.round(fraction * 100)}% done`
                }`}
                style={({ pressed }) => [
                  styles.day,
                  {
                    backgroundColor: isFuture
                      ? 'transparent'
                      : neutral
                        ? colors.empty
                        : progressColor(fraction),
                  },
                  isToday && styles.today,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    isFuture && styles.futureText,
                    !neutral && { color: progressTextColor(fraction) },
                  ]}
                >
                  {date.getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <LegendItem color={progressColor(0)} label="None" />
        <LegendItem color={progressColor(0.5)} label="Some" />
        <LegendItem color={progressColor(1)} label="All done" />
      </View>
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendSwatch, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  arrow: { fontSize: 30, lineHeight: 32, color: colors.text, paddingHorizontal: 8 },
  arrowDisabled: { color: colors.border },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  weekday: {
    flex: 1,
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 36,
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  day: { flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: colors.text },
  dayText: { fontSize: 15, fontWeight: '600', color: colors.text },
  futureText: { color: colors.faint, fontWeight: '400' },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 14,
    rowGap: 6,
    marginTop: 10,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: { width: 14, height: 14, borderRadius: 4 },
  legendText: { fontSize: 12, color: colors.muted },
});
