import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Checklist from './Checklist';
import { Entries, GoalsForDate } from '../types';
import { formatLong } from '../dates';
import { completion } from '../progress';
import { colors } from '../theme';

type Props = {
  dateKey: string | null;
  goalsFor: GoalsForDate;
  entries: Entries;
  onToggle: (dateKey: string, goalId: string) => void;
  onClose: () => void;
};

/** Lets you view or edit the checklist for any past day. */
export default function DayModal({ dateKey, goalsFor, entries, onToggle, onClose }: Props) {
  const goals = dateKey ? goalsFor(dateKey) : [];
  const done = dateKey ? entries[dateKey] ?? [] : [];
  const pct = Math.round(completion(done, goals) * 100);

  return (
    <Modal
      visible={dateKey !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{dateKey ? formatLong(dateKey) : ''}</Text>
            <Text style={styles.subtitle}>
              {goals.length ? `${pct}% complete` : 'Rest day: nothing scheduled'}
            </Text>
          </View>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.done}>Done</Text>
          </Pressable>
        </View>
        {dateKey && (
          <Checklist
            goals={goals}
            done={done}
            onToggle={(goalId) => onToggle(dateKey, goalId)}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 4 },
  done: { fontSize: 17, fontWeight: '600', color: colors.accent },
});
