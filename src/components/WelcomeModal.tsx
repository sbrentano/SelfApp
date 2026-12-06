import React, { useState } from 'react';
import {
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
import EmojiPicker, { EMOJI_CHOICES } from './EmojiPicker';
import { Goal } from '../types';
import { formatLong } from '../dates';
import { newId } from '../storage';
import { colors } from '../theme';

type Props = {
  visible: boolean;
  dateKey: string;
  /** Goals already scheduled for this weekday. */
  scheduled: Goal[];
  /** Extra goals added just for this day. */
  todayGoals: Goal[];
  onChangeTodayGoals: (goals: Goal[]) => void;
  onEditSchedule: () => void;
  onClose: () => void;
};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Shown the first time the app is opened each day: review the plan and add today's goals. */
export default function WelcomeModal({
  visible,
  dateKey,
  scheduled,
  todayGoals,
  onChangeTodayGoals,
  onEditSchedule,
  onClose,
}: Props) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);

  const addGoal = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onChangeTodayGoals([...todayGoals, { id: newId(), name: trimmed, emoji }]);
    setName('');
  };

  const removeGoal = (id: string) => onChangeTodayGoals(todayGoals.filter((g) => g.id !== id));

  const total = scheduled.length + todayGoals.length;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={{ paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.wave}>👋</Text>
            <Text style={styles.title}>{greeting()}!</Text>
            <Text style={styles.date}>{formatLong(dateKey)}</Text>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Already on your schedule</Text>
              <Pressable onPress={onEditSchedule} hitSlop={8}>
                <Text style={styles.link}>Edit schedule</Text>
              </Pressable>
            </View>
            {scheduled.length ? (
              <View style={styles.list}>
                {scheduled.map((g) => (
                  <View key={g.id} style={styles.goal}>
                    <Text style={styles.goalEmoji}>{g.emoji}</Text>
                    <Text style={styles.goalName}>{g.name}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.muted}>Nothing scheduled today. Enjoy the rest day, or add something below.</Text>
            )}

            <Text style={[styles.sectionLabel, { marginTop: 28 }]}>Anything else for today?</Text>
            {todayGoals.length > 0 && (
              <View style={[styles.list, { marginBottom: 12 }]}>
                {todayGoals.map((g) => (
                  <View key={g.id} style={styles.goal}>
                    <Text style={styles.goalEmoji}>{g.emoji}</Text>
                    <Text style={styles.goalName}>{g.name}</Text>
                    <Pressable onPress={() => removeGoal(g.id)} hitSlop={8}>
                      <Text style={styles.remove}>✕</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
            <EmojiPicker value={emoji} onChange={setEmoji} />
            <View style={styles.addRow}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Finish the lab report"
                placeholderTextColor={colors.muted}
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={addGoal}
              />
              <Pressable
                onPress={addGoal}
                style={[styles.addButton, !name.trim() && { opacity: 0.4 }]}
                disabled={!name.trim()}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </Pressable>
            </View>
            <Text style={styles.hint}>Goals added here only count for today.</Text>
          </ScrollView>

          <Pressable onPress={onClose} style={styles.startButton}>
            <Text style={styles.startButtonText}>
              {total ? `Start my day · ${total} goal${total === 1 ? '' : 's'}` : 'Start my day'}
            </Text>
          </Pressable>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 12 },
  wave: { fontSize: 44, marginTop: 12 },
  title: { fontSize: 32, fontWeight: '800', color: colors.text, marginTop: 8 },
  date: { fontSize: 16, color: colors.muted, marginTop: 4, marginBottom: 28 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  link: { fontSize: 14, fontWeight: '600', color: colors.accent, marginBottom: 10 },
  list: { gap: 8 },
  goal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  goalEmoji: { fontSize: 20 },
  goalName: { flex: 1, fontSize: 16, color: colors.text },
  remove: { fontSize: 16, color: colors.danger },
  muted: { fontSize: 15, color: colors.muted },
  addRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  input: {
    flex: 1,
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
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  hint: { fontSize: 13, color: colors.muted, marginTop: 8 },
  startButton: {
    backgroundColor: colors.text,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  startButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
});
