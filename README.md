# SelfApp

[![Tests](https://github.com/sbrentano/SelfApp/actions/workflows/tests.yml/badge.svg)](https://github.com/sbrentano/SelfApp/actions/workflows/tests.yml)

A mobile habit tracker built with **React Native**, **Expo** and **TypeScript**. Each day you check off the habits you've set, and the home screen shows a month calendar shaded by how much of your list you finished.

<p align="center">
  <img src="docs/welcome.png" alt="SelfApp welcome screen: greeting, add a goal, today's goals list" width="280">
  &nbsp;&nbsp;
  <img src="docs/home.png" alt="SelfApp home screen: stats, month calendar and today's checklist" width="280">
</p>

## Features

- **Month calendar home screen.** Each day is colored by how it went: red if nothing got done, yellow if some goals were done, green if all of them were. A day with nothing done is red, even if nothing was scheduled; days before you started using the app stay gray. You can go back through earlier months.
- **Daily welcome screen.** The first time you open the app each day, a separate screen says good morning or good afternoon and asks what your goals are today. Add one-off goals, or tap Skip, and you land on the calendar screen. “+ Add goal” brings it back later.
- **Scheduled goals.** Goals repeat on the days you pick, like the gym every day except Sunday. Each goal gets an emoji, and you can reorder or remove them.
- **Daily checklist.** Today's goals sit under the calendar. Tap any past day to fill it in or fix it.
- **History stays put.** Adding, removing or rescheduling a goal only affects today onward. Past days keep the goals they had, so the calendar and your streak don't change after the fact.
- **Stats.** Your current streak, perfect days this month, and today's progress.
- **Dark mode.** The whole app uses a dark theme, easy on the eyes at night.
- **Works offline.** Data is saved on the device with AsyncStorage, so there's no account or server.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React Native with Expo |
| Language | TypeScript |
| Storage | `@react-native-async-storage/async-storage` |
| Layout | `react-native-safe-area-context` |

## Project structure

```
App.tsx                     Switches between the welcome screen and the home screen (stats, calendar, today's checklist)
src/
  types.ts                  Habit and Entries types
  dates.ts                  Date keys and month-grid helpers
  progress.ts               Goals per day, completion %, streaks, perfect-day counts
  habits.ts                 Start dates, removals and schedule history for recurring goals
  storage.ts                Loading and saving with AsyncStorage, default goals
  theme.ts                  Dark theme colors and the progress color scale
  components/
    Calendar.tsx            Month grid shaded by completion
    Checklist.tsx           Checkable habit list
    DayModal.tsx            Edit the checklist for any past day
    HabitsModal.tsx         Add, remove, reorder and schedule recurring goals
    WelcomeScreen.tsx       Once-a-day start screen: greeting, today's goals, Skip or Done
    DayPicker.tsx           S M T W T F S schedule toggles
    EmojiPicker.tsx         Emoji chooser for goals
```

Each day's data is stored as a map from date to the habits completed that day:

```json
{ "2026-12-02": ["gym", "homework"] }
```

## Running it

You need [Node.js](https://nodejs.org) (LTS) and the **Expo Go** app on your phone.

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on Android, or with the Camera app on iPhone. Your phone and computer need to be on the same Wi-Fi. If they aren't, run `npx expo start --tunnel`.

## Tests

The date and progress logic is covered by 39 Jest tests in `src/__tests__/`. GitHub Actions runs them, plus typecheck and lint, on every push and pull request.

```bash
npm test
```

## Roadmap

- [ ] Daily reminder notifications (`expo-notifications`)
- [x] Screenshot in this README
- [ ] GIF of checking off a day
- [ ] Log amounts, like minutes of homework, instead of just checking a box
- [ ] Per-habit stats and charts
- [x] Dark mode
- [ ] Export and back up data
- [x] Unit tests for `progress.ts`, `habits.ts` and `dates.ts` with Jest
