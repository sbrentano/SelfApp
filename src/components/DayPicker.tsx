import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { WEEKDAYS, WEEKDAY_NAMES } from '../dates';
import { colors } from '../theme';

type Props = {
  /** Selected days of the week, 0 = Sunday … 6 = Saturday. */
  days: number[];
  onChange: (days: number[]) => void;
};

/** Row of S M T W T F S toggles for picking which days a goal repeats on. */
export default function DayPicker({ days, onChange }: Props) {
  const toggle = (day: number) => {
    if (days.includes(day)) {
      if (days.length === 1) return; // a scheduled goal needs at least one day
      onChange(days.filter((d) => d !== day));
    } else {
      onChange([...days, day].sort((a, b) => a - b));
    }
  };

  return (
    <View style={styles.row}>
      {WEEKDAYS.map((letter, day) => {
        const on = days.includes(day);
        return (
          <Pressable
            key={day}
            onPress={() => toggle(day)}
            hitSlop={4}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={WEEKDAY_NAMES[day]}
            style={[styles.chip, on && styles.chipOn]}
          >
            <Text style={[styles.letter, on && styles.letterOn]}>{letter}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  chip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  letter: { fontSize: 13, fontWeight: '700', color: colors.muted },
  letterOn: { color: colors.onAccent },
});
