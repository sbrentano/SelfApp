import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export const EMOJI_CHOICES = ['⭐', '🏋️', '📚', '🎯', '💻', '🏃', '🧘', '💧', '😴', '🎸', '📖', '🥗', '🧹', '📞'];

type Props = {
  value: string;
  onChange: (emoji: string) => void;
};

export default function EmojiPicker({ value, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={styles.row}>
        {EMOJI_CHOICES.map((e) => (
          <Pressable
            key={e}
            onPress={() => onChange(e)}
            style={[styles.choice, value === e && styles.selected]}
            accessibilityLabel={`Use ${e}`}
          >
            <Text style={styles.emoji}>{e}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  choice: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: { borderColor: colors.accent, borderWidth: 2 },
  emoji: { fontSize: 22 },
});
