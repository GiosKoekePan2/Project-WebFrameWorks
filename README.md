# PRogress 💪

PRogress is a mobile workout tracker built with **React Native** and **Expo**.
Create your own training routines, log every set during your workout, follow your
rest time with a timer, voice coach and notification, and look back on your progress.

Made by Giovanni for the course **Webframeworks** (AP Hogeschool, 2026).

---

## Features

- **Routines** – create routines (e.g. _Monday – Legs + Shoulders_) and add exercises with sets, reps, start weight and rest time
- **Exercise catalogue** – search exercises or create your own with a muscle group
- **Workout mode** – log reps and weight per set, mark sets as done, rest timer between sets
- **Resume** – an unfinished workout is saved locally and can be resumed after closing the app
- **History** – all finished workouts with date and duration, plus a calendar that highlights training days
- **Exercise detail** – personal record and all logged sets per exercise
- **Home dashboard** – steps this session, workouts this week, last workout and the next routine in your schedule
- **Settings** – voice coach on/off, daily step goal and training days in your calendar
- **Delete** – remove routines, exercises from a routine and workouts

## Expo features

| Feature       | Package              | What it does in PRogress                                                                                 | Permission                                                |
| ------------- | -------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Notifications | `expo-notifications` | Notification when your rest time is over (also when the phone is locked)                                 | Yes, the app keeps working without it and shows a warning |
| Speech        | `expo-speech`        | Voice coach that announces your rest time and when the rest is over (can be turned off)                  | No                                                        |
| Pedometer     | `expo-sensors`       | Step counter with a daily step goal on the home screen                                                   | Yes, a message is shown when it is unavailable or denied  |
| Calendar      | `expo-calendar`      | Adds your training days as weekly recurring events (18:00) to the device calendar and removes them again | Yes, a message is shown when access is denied             |

> ⚠️ **Pedometer** (on Android) and **Calendar** do not work in Expo Go.
> The app is tested with a **development build** (see below).

## Data

**Supabase** (backend)

| Table                               | Content                                                      |
| ----------------------------------- | ------------------------------------------------------------ |
| `exercises`                         | Exercise catalogue (shared exercises + your own)             |
| `routines`                          | Your routines                                                |
| `routine_exercises`                 | Exercises in a routine with sets, reps, weight and rest time |
| `workout_sessions`                  | Finished workouts with start and end time                    |
| `set_logs`                          | Every logged set (weight and reps)                           |
| `profiles`, `follows`, `feed_posts` | Prepared for the social feed (next step)                     |

Users are signed in **anonymously**, and Row Level Security makes sure everyone only sees their own data.

**AsyncStorage** (on the device)

| Key             | Content                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `activeWorkout` | The workout in progress, so it can be resumed after closing the app      |
| `settings`      | Voice coach, step goal, training days and the ids of the calendar events |

## Tech stack

- Expo SDK 58 with **Expo Router** (file-based routing, native tabs)
- React Native + **TypeScript**
- **Context** for shared state (`WorkoutContext`, `SettingsContext`)
- **Supabase** (`@supabase/supabase-js`)
- **AsyncStorage**
- `react-native-calendars` for the calendar on the History screen

## Project structure

```
src/
├── app/                      # screens (Expo Router)
│   ├── _layout.tsx           # root Stack + providers
│   ├── (tabs)/               # Home, Routines, History, Feed
│   ├── routines/[id].tsx     # routine detail (dynamic route)
│   ├── exercises/[id].tsx    # exercise detail (dynamic route)
│   ├── workout/[routineId].tsx
│   ├── add-exercise.tsx      # modal, receives routineId as parameter
│   ├── settings.tsx
│   └── scan.tsx
├── components/               # Header, SetRow
├── context/                  # WorkoutContext, SettingsContext
├── constants/theme.ts        # colors, spacing, font sizes
├── lib/                      # Supabase client + API functions
└── types.ts                  # TypeScript interfaces
```

## Getting started

1. **Install the dependencies**

   ```bash
   npm install
   ```

2. **Create a `.env.local` file** in the root of the project with your Supabase credentials

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=<your-publishable-key>
   ```

3. **Build and install the development build** (needed for Pedometer and Calendar)

   ```bash
   npm install -g eas-cli
   eas login
   eas build --platform android --profile development
   ```

   Install the APK from the build link on your Android phone.

4. **Start the app**

   ```bash
   npx expo start
   ```

   Press `s` to switch to the development build if needed, and open **PRogress** on your phone.

## Next steps

- **Feed and Scan**: follow friends by scanning their QR code (`expo-camera`) and see their workouts in the feed.
  The screens and navigation are already there, and the Supabase tables are prepared.
- Add an exercise to a workout in progress.

## Use of AI

In line with the project assignment, AI was used for the **project proposal**, the **Supabase connection**
(client, tables, policies and query functions in `src/lib`) and the **styling**.
Routing, lists, state, hooks, context, AsyncStorage, the Expo features and the components were written by myself.
