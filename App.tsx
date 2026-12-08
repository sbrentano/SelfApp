import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import Calendar from './src/components/Calendar';
import Checklist from './src/components/Checklist';
import DayModal from './src/components/DayModal';
import HabitsModal from './src/components/HabitsModal';
import WelcomeScreen from './src/components/WelcomeScreen';
import { DayGoals, Entries, Goal, Habit } from './src/types';
import { fromKey, toKey, weekdayOf } from './src/dates';
import { currentStreak, goalsForDate, perfectDaysInMonth, trackingStart } from './src/progress';
import { activeHabits, applyHabitEdit, daysOn } from './src/habits';
import {
  loadData,
  saveDayGoals,
  saveEntries,
  saveHabits,
  saveLastWelcome,
} from './src/storage';
import { colors } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <HomeScreen />
    </SafeAreaProvider>
  );
}

function HomeScreen() {
  const [todayKey, setTodayKey] = useState(() => toKey(new Date()));
  const today = fromKey(todayKey);

  const [loaded, setLoaded] = useState(false);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Entries>({});
  const [dayGoals, setDayGoals] = useState<DayGoals>({});
  const [lastWelcome, setLastWelcome] = useState<string | null>(null);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [editingHabits, setEditingHabits] = useState(false);
  // The welcome screen is shown instead of the calendar screen until they tap Skip or Done.
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  useEffect(() => {
    loadData().then((data) => {
      setHabits(data.habits);
      setEntries(data.entries);
      setDayGoals(data.dayGoals);
      setLastWelcome(data.lastWelcome);
      setLoaded(true);
    });
  }, []);

  // If the app sat in the background overnight, pick up the new day when it comes back.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setTodayKey(toKey(new Date()));
    });
    return () => sub.remove();
  }, []);

  // First open of the day: show the welcome screen.
  useEffect(() => {
    if (loaded && lastWelcome !== todayKey) setWelcomeOpen(true);
  }, [loaded, lastWelcome, todayKey]);

  const goalsFor = useCallback(
    (key: string) => goalsForDate(key, habits, dayGoals),
    [habits, dayGoals],
  );

  const toggle = useCallback((dateKey: string, goalId: string) => {
    setEntries((prev) => {
      const done = prev[dateKey] ?? [];
      const nextDone = done.includes(goalId)
        ? done.filter((id) => id !== goalId)
        : [...done, goalId];
      const next = { ...prev, [dateKey]: nextDone };
      if (!nextDone.length) delete next[dateKey];
      saveEntries(next);
      return next;
    });
  }, []);

  // The goals screen only sees active habits; applyHabitEdit keeps removed
  // habits and old schedules so past days don't change.
  const updateHabits = useCallback(
    (nextActive: Habit[]) => {
      setHabits((prev) => {
        const next = applyHabitEdit(prev, nextActive, todayKey);
        saveHabits(next);
        return next;
      });
    },
    [todayKey],
  );
  const currentHabits = useMemo(() => activeHabits(habits), [habits]);

  const updateTodayGoals = useCallback(
    (goals: Goal[]) => {
      setDayGoals((prev) => {
        const next = { ...prev, [todayKey]: goals };
        if (!goals.length) delete next[todayKey];
        saveDayGoals(next);
        return next;
      });
    },
    [todayKey],
  );

  const closeWelcome = () => {
    setWelcomeOpen(false);
    setLastWelcome(todayKey);
    saveLastWelcome(todayKey);
  };

  const closeHabits = () => setEditingHabits(false);

  const goToMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };
  const canGoNext =
    viewYear < today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth < today.getMonth());

  const todayGoals = goalsFor(todayKey);
  const todayDone = entries[todayKey] ?? [];
  const todayCount = todayGoals.filter((g) => todayDone.includes(g.id)).length;
  const scheduledToday = habits.filter((h) => daysOn(h, todayKey).includes(weekdayOf(todayKey)));

  const firstTracked = useMemo(
    () => trackingStart(habits, entries, dayGoals),
    [habits, entries, dayGoals],
  );
  const streak = useMemo(() => currentStreak(entries, goalsFor), [entries, goalsFor]);
  const perfectDays = useMemo(
    () => perfectDaysInMonth(entries, goalsFor, viewYear, viewMonth),
    [entries, goalsFor, viewYear, viewMonth],
  );

  if (!loaded) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (welcomeOpen) {
    return (
      <>
        <StatusBar style="light" />
        <WelcomeScreen
          scheduled={scheduledToday}
          todayGoals={dayGoals[todayKey] ?? []}
          onChangeTodayGoals={updateTodayGoals}
          onFinish={closeWelcome}
        />
      </>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Text style={styles.appTitle}>SelfApp</Text>
          <Pressable onPress={() => setEditingHabits(true)} hitSlop={12}>
            <Text style={styles.link}>Schedule</Text>
          </Pressable>
        </View>

        <View style={styles.stats}>
          <Stat value={`🔥 ${streak}`} label="day streak" />
          <Stat value={`${perfectDays}`} label="perfect days this month" />
          <Stat value={`${todayCount}/${todayGoals.length}`} label="done today" />
        </View>

        <Calendar
          year={viewYear}
          month={viewMonth}
          goalsFor={goalsFor}
          entries={entries}
          trackingStart={firstTracked}
          onSelectDay={setSelectedDay}
          onPrev={() => goToMonth(-1)}
          onNext={() => goToMonth(1)}
          canGoNext={canGoNext}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today</Text>
          <Pressable onPress={() => setWelcomeOpen(true)} hitSlop={12}>
            <Text style={styles.link}>+ Add goal</Text>
          </Pressable>
        </View>
        <Checklist
          goals={todayGoals}
          done={todayDone}
          onToggle={(goalId) => toggle(todayKey, goalId)}
          emptyText="Nothing scheduled today. Tap “+ Add goal” to plan something."
        />
        <Text style={styles.hint}>Tap any past day on the calendar to fill it in.</Text>
      </ScrollView>

      <DayModal
        dateKey={selectedDay}
        goalsFor={goalsFor}
        entries={entries}
        onToggle={toggle}
        onClose={() => setSelectedDay(null)}
      />
      <HabitsModal
        visible={editingHabits}
        habits={currentHabits}
        onChange={updateHabits}
        onClose={closeHabits}
      />
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingBottom: 40 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  appTitle: { fontSize: 28, fontWeight: '800', color: colors.text },
  link: { fontSize: 15, fontWeight: '600', color: colors.accent },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  hint: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 16 },
});
