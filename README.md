# Focus Room

A calm, premium Pomodoro dashboard built with React and Vite. One timer, one task list, four immersive rooms, live ambient sound, and a record of the work you actually did.

**Live:** https://focus-room-production.up.railway.app

## Features

- **Customizable Pomodoro timer** — focus, short break and long break lengths, plus rounds before a long break. Timestamp-based countdown that does not drift in background tabs.
- **Four immersive room themes** — Cozy, Rainy, Forest and Minimal. Each room has its own palette, animated scene (embers, rain, leaves, paper light) and signature soundscape.
- **Ambient sound, synthesized locally** — Fireplace, Rain, Forest, Waves and Deep noise, generated with the Web Audio API. Master on/off, per-sound selection and a volume slider. No audio files or paid APIs.
- **Daily task manager** — add, complete, delete, and pick the single task you are focusing on. Quick-add suggestions when the list is empty.
- **Focus session history** — every finished focus session is logged with its time, length and linked task.
- **Productivity heatmap** — a 12-week contribution grid with levels, day tooltips, streak, weekly minutes, total sessions and best day.
- **Focus mode** — while a focus session runs, the chrome and insights dim so the timer and task stay in front.
- **Completion chime**, toast feedback, and keyboard shortcuts: `Space` to start/pause, `R` to reset.
- Everything persists in `localStorage`; the app works with no account, network calls or external services.
- Fully responsive, with reduced-motion support.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://127.0.0.1:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Deploy

Railway project `focus-room` deploys the `master` branch of this repository. Every push runs `npm run build` and serves the static `dist/` folder via `serve -s dist` on Railway's injected `$PORT` (see `railway.json`).

## Project layout

```
index.html                  Vite entry + initial room boot
src/
  App.jsx                   App state, rooms, ambient sound, history, tasks
  main.jsx                  React root
  styles.css                Design tokens, room palettes, scenes and components
  components/
    Header.jsx              Brand, room switcher, soundscape and settings
    RoomSwitcher.jsx        Cozy / Rainy / Forest / Minimal tabs
    Scene.jsx               Animated ambient scene per room
    SoundPanel.jsx          Ambient sound, volume and chime controls
    Insights.jsx            Heatmap and focus history cards
    TimerPanel.jsx          Mode tabs, ring, countdown, controls, cycle
    TasksPanel.jsx          Task form, list, empty state, progress
    SettingsDialog.jsx      Configurable durations and rounds
    icons.jsx               Inline SVG icon set
  hooks/
    usePomodoroTimer.js     Timestamp-driven timer state machine
    useStoredState.js       localStorage-backed React state
  lib/
    ambient.js              Web Audio soundscape engine
    audio.js                Completion chime
    insights.js             Heatmap, streak and date formatting helpers
    pomodoro.js             Modes, labels, time formatting
    rooms.js                Room and sound metadata
    storage.js              Storage keys, defaults, load and sanitize helpers
legacy/index.html           The original single-file version, kept for reference
```

## Storage keys

- `focusroom:v2:tasks`
- `focusroom:v2:active-task`
- `focusroom:v2:settings` — room, ambient sound, volume, chime, durations
- `focusroom:v3:history` — minutes and sessions per calendar day
- `focusroom:v3:sessions` — recent focus session log

Settings and stored data are normalized on read, so malformed or out-of-range values fall back to safe defaults. Old `focusroom:v2:stats` data seeds the heatmap once, and an old light/dark preference maps to the Minimal/Cozy room.
