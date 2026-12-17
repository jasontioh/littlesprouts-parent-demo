# Little Sprouts — Family App Demo

A warm, calming window into a child's kindergarten day — the parent companion in the generic
"Little Sprouts Kindergarten" demo suite. Follows **Mia Chen** (Sunflower Class) through her
day, journal, attendance and notices from her mum **Lina Chen**'s point of view.

**Live demo:** https://jasontioh.github.io/littlesprouts-parent-demo/

Presented as a **mobile app experience**: on desktop it sits inside a phone frame with a
branded showcase panel; on phones it runs full-screen with a bottom tab bar, single-column
story timeline and in-phone toasts.

![Today preview](docs/screenshots/today.png)

## What's inside

- **Today** — personal greeting hero with Mia's family card, day summary tiles (meals, nap
  duration, learning moments), a chronological **Mia's day** timeline, a note from her teacher,
  the next lesson in class and a cute **Photo moments** strip.
- **Journal** — 10-day horizontal date strip with activity dots, filters (All, Meals, Naps,
  Learning, Care, Health), per-day badges, chronological timeline, and cosy weekend empty states.
- **Attendance** — animated attendance ring, present/absent/streak chips, navigable monthly
  calendar (green present days, coral absent days, today ring), days-missed list and a gentle
  "need a day off?" card.
- **Notices** — published class + personal notices, unread "New" gradient cards, tap-to-read,
  "Mark all read", filter tabs, unread indicator on the top-bar bell.
- **Family Profile** — child hero card, guardians, home address, approved pick-up plates,
  teacher & school cards, light/dark appearance picker, notification toggles, demo reset.
- **Language:** full light/dark parity, phone-frame showcase on desktop + full-screen on
  phones, animated bottom tab bar and app-bar header, motion throughout, reduced-motion support.

## Tech Stack

Vite 8 · React 19 · TypeScript 7 · Tailwind CSS v4 · Motion · React Router 7 · Lucide ·
Fraunces & Manrope variable fonts. No backend — all demo data is generated in memory and
resets on reload.

## Getting Started

Live site: https://jasontioh.github.io/littlesprouts-parent-demo/ (auto-deploys from `main` via GitHub Actions).

Requires Node 22+ (`nodejs 22.23.5` pinned in `.tool-versions`).

```bash
npm install
npm run dev        # http://localhost:5175
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ at http://localhost:4175
```

## Demo flows to try

1. On **Today**, scroll through Mia's timeline, teacher note and photo moments.
2. Open **Journal** — pick a weekday to see that day's story, or a weekend for a cosy empty state;
   try the **Meals** filter.
3. On **Attendance**, browse the month with the arrows and see days missed.
4. Open **Notices** — tap a card to mark it read, or **Mark all read**; watch the bell dot clear.
5. Visit **Family Profile** (top-right avatar) to toggle dark mode or notification preferences.

## Structure

```
src/
  components/layout/   AppShell, Sidebar, Topbar, BottomNav, nav
  components/ui/       Button, Field, Overlays, primitives, ClassChip
  components/decor/    Sprout logo & mascot, doodles
  components/DayTimeline.tsx
  data/                types, activity metadata, seed data (45-day attendance, Mia-rich logs)
  lib/                 utils, tones, motion presets, log helpers, persona
  pages/               Today, Journal, Attendance, Notices, Profile
  store/               AppStore, ReadContext, ThemeContext, ToastContext
```

Design tokens & rationale live in [`DESIGN.md`](DESIGN.md). All names, contacts and records
are fictional.
