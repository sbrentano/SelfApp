import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Goal } from '../types';
import { colors } from '../theme';

type Props = {
  goals: Goal[];
  done: string[];
  onToggle: (goalId: string) => void;
  emptyText?: string;
};

export default function Checklist({ goals, done, onToggle, emptyText }: Props) {
  if (!goals.length) {
    return <Text style={styles.empty}>{emptyText ?? 'Nothing planned for this day.'}</Text>;
  }

  return (
    <View style={styles.list}>
      {goals.map((goal) => {
        const checked = done.includes(goal.id);
        return (
          <Pressable
            key={goal.id}
            onPress={() => onToggle(goal.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            style={({ pressed }) => [styles.row, checked && styles.rowChecked, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.emoji}>{goal.emoji}</Text>
            <Text style={[styles.name, checked && styles.nameChecked]}>{goal.name}</Text>
            <View style={[styles.box, checked && styles.boxChecked]}>
              {checked && <Text style={styles.check}>✓</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  rowChecked: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  emoji: { fontSize: 22, marginRight: 12 },
  name: { flex: 1, fontSize: 16, color: colors.text },
  nameChecked: { color: colors.muted, textDecorationLine: 'line-through' },
  box: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.accent, borderColor: colors.accent },
  check: { color: colors.onAccent, fontSize: 16, fontWeight: '800' },
  empty: { color: colors.muted, fontSize: 15, textAlign: 'center', paddingVertical: 12 },
});
