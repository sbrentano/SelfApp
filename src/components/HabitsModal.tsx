import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DayPicker from './DayPicker';
import EmojiPicker, { EMOJI_CHOICES } from './EmojiPicker';
import { Habit } from '../types';
import { describeDays, toKey } from '../dates';
import { ALL_DAYS, newId } from '../storage';
import { colors } from '../theme';

type Props = {
  visible: boolean;
  habits: Habit[];
  onChange: (habits: Habit[]) => void;
  onClose: () => void;
};

/** Add, remove, reorder and schedule the goals that repeat each week. */
export default function HabitsModal({ visible, habits, onChange, onClose }: Props) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);
  const [days, setDays] = useState<number[]>(ALL_DAYS);

  const addHabit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onChange([...habits, { id: newId(), name: trimmed, emoji, days, start: toKey(new Date()) }]);
    setName('');
    setDays(ALL_DAYS);
  };

  const updateDays = (id: string, nextDays: number[]) =>
    onChange(habits.map((h) => (h.id === id ? { ...h, days: nextDays } : h)));

  const removeHabit = (habit: Habit) => {
    Alert.alert(
      'Remove goal?',
      `"${habit.name}" will no longer appear on your checklist. Days you already tracked keep it.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onChange(habits.filter((h) => h.id !== habit.id)),
        },
      ],
    );
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= habits.length) return;
    const next = [...habits];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Scheduled goals</Text>
              <Text style={styles.subtitle}>
                These show up automatically on the days you pick.
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12}>
              <Text style={styles.done}>Done</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{ gap: 10, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            {habits.map((habit, i) => (
              <View key={habit.id} style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.emoji}>{habit.emoji}</Text>
                  <Text style={styles.name}>{habit.name}</Text>
                  <Pressable onPress={() => move(i, -1)} hitSlop={8} disabled={i === 0}>
                    <Text style={[styles.icon, i === 0 && styles.iconDisabled]}>↑</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => move(i, 1)}
                    hitSlop={8}
                    disabled={i === habits.length - 1}
                  >
                    <Text style={[styles.icon, i === habits.length - 1 && styles.iconDisabled]}>
                      ↓
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => removeHabit(habit)} hitSlop={8}>
                    <Text style={[styles.icon, { color: colors.danger }]}>✕</Text>
                  </Pressable>
                </View>
                <DayPicker days={habit.days} onChange={(d) => updateDays(habit.id, d)} />
                <Text style={styles.schedule}>{describeDays(habit.days)}</Text>
              </View>
            ))}

            <Text style={styles.sectionLabel}>Add a scheduled goal</Text>
            <EmojiPicker value={emoji} onChange={setEmoji} />
            <TextInput
              keyboardAppearance="dark"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Go to the gym"
              placeholderTextColor={colors.muted}
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={addHabit}
            />
            <Text style={styles.label}>Repeats on</Text>
            <DayPicker days={days} onChange={setDays} />
            <Text style={styles.schedule}>{describeDays(days)}</Text>
            <Pressable
              onPress={addHabit}
              style={[styles.addButton, !name.trim() && { opacity: 0.4 }]}
              disabled={!name.trim()}
            >
              <Text style={styles.addButtonText}>Add goal</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 4 },
  done: { fontSize: 17, fontWeight: '600', color: colors.accent },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emoji: { fontSize: 22 },
  name: { flex: 1, fontSize: 16, color: colors.text },
  icon: { fontSize: 18, color: colors.muted, paddingHorizontal: 4 },
  iconDisabled: { color: colors.border },
  schedule: { fontSize: 13, color: colors.muted },
  sectionLabel: {
    marginTop: 16,
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: 4 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  addButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  addButtonText: { color: colors.onAccent, fontSize: 16, fontWeight: '700' },
});
