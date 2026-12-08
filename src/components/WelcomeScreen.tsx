import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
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
import { newId } from '../storage';
import { colors } from '../theme';

type Props = {
  /** Goals already scheduled for today, listed under the text box. */
  scheduled: Goal[];
  /** Extra goals added just for today. */
  todayGoals: Goal[];
  onChangeTodayGoals: (goals: Goal[]) => void;
  /** Called by both Skip and Done; leads to the calendar screen. */
  onFinish: () => void;
};

export function greeting(hour = new Date().getHours()): string {
  return hour < 12 ? 'Good morning' : 'Good afternoon';
}

/** Full-screen start of the day: greet, ask for today's goals, then go to the calendar. */
export default function WelcomeScreen({ scheduled, todayGoals, onChangeTodayGoals, onFinish }: Props) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);

  const addGoal = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onChangeTodayGoals([...todayGoals, { id: newId(), name: trimmed, emoji }]);
    setName('');
  };

  const removeGoal = (id: string) => onChangeTodayGoals(todayGoals.filter((g) => g.id !== id));

  // Anything still typed in the box counts when they tap Done.
  const done = () => {
    addGoal();
    onFinish();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Pressable onPress={onFinish} hitSlop={12} accessibilityRole="button">
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>{greeting()}!</Text>
          <Text style={styles.question}>What are your goals today?</Text>

          <EmojiPicker value={emoji} onChange={setEmoji} />
          <View style={styles.addRow}>
            <TextInput
              keyboardAppearance="dark"
              value={name}
              onChangeText={setName}
              placeholder="Add a goal"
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

          {scheduled.length + todayGoals.length > 0 && (
            <View style={styles.list}>
              {scheduled.map((g) => (
                <View key={g.id} style={styles.goal}>
                  <Text style={styles.goalEmoji}>{g.emoji}</Text>
                  <Text style={styles.goalName}>{g.name}</Text>
                  <Text style={styles.tag}>Scheduled</Text>
                </View>
              ))}
              {todayGoals.map((g) => (
                <View key={g.id} style={styles.goal}>
                  <Text style={styles.goalEmoji}>{g.emoji}</Text>
                  <Text style={styles.goalName}>{g.name}</Text>
                  <Pressable onPress={() => removeGoal(g.id)} hitSlop={8} accessibilityLabel={`Remove ${g.name}`}>
                    <Text style={styles.remove}>✕</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <Pressable onPress={done} style={styles.doneButton} accessibilityRole="button">
          <Text style={styles.doneButtonText}>Done</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'flex-end', paddingVertical: 12 },
  skip: { fontSize: 16, fontWeight: '600', color: colors.muted },
  content: { paddingTop: 32, paddingBottom: 24 },
  title: { fontSize: 34, fontWeight: '800', color: colors.text },
  question: { fontSize: 20, color: colors.text, marginTop: 12, marginBottom: 20 },
  list: { gap: 8, marginTop: 16 },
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
  tag: { fontSize: 12, fontWeight: '600', color: colors.muted },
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
  addButtonText: { color: colors.onAccent, fontSize: 16, fontWeight: '700' },
  doneButton: {
    backgroundColor: colors.text,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  doneButtonText: { color: colors.background, fontSize: 17, fontWeight: '700' },
});
