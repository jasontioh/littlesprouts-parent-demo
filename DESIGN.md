# Little Sprouts — Family App Design System

Part of the Little Sprouts demo suite (see `littlesprouts-admin-demo/DESIGN.md` for the full
token rationale). Same sunlit storybook language, softened for parents: calmer pacing,
warmer gradients, a story-like timeline.

## Personality

- **Voice:** gentle, proud, reassuring. "Here's how Mia's day is blooming", "What a reliable
  little sprout!", "take care, Mia!"
- **Demo family:** Lina Chen (mum) · Wei Chen (dad) · **Mia Chen** (age 4, Sunflower Class,
  teacher Ms. Hannah Lim).
- **Mood:** a keepsake journal rather than an operations console — fewer controls, more story.

## Tokens (identical to the admin demo)

- Canvas `#F7F2E8` warm cream · Surface `#FFFDF8` · Ink `#22302A`
- Brand leaf `#2E7D5B` · Accent coral `#EE855C` · Sun `#F2B84B` · Sky `#7FB4DD` ·
  Berry `#D9738F` · Lavender `#9B8BDB` · Mint `#57B39C`
- Sidebar `#1E3B30` (deep forest) with cream active pill; full dark theme via
  `[data-theme="dark"]` in `src/index.css`.
- Radii: controls 12–16px, cards 24px, hero 30px, pills full.
- Type: Fraunces Variable (soft display) + Manrope Variable (UI).

## Parent-specific patterns

- **DayTimeline:** time column → coloured activity icon on a thin dotted connector → story
  card with title, detail, note and "Shared by …". Used in Today and Journal.
- **Child sticker card:** Mia's avatar, class chip and present/absent badge tucked into the hero.
- **Photo moments:** tilted polaroid-style cards with pastel gradient tiles and oversized emojis.
- **Unread notices:** warm gradient cards with a "New" badge and sparkle watermark; tapping
  marks read and clears the top-bar bell dot (`ReadContext`).
- **Attendance calendar:** Monday-first month grid, soft green/coral day cells, today ring,
  legend, month navigation, "Days missed" list.
- **Phone shell:** on desktop/tablet the app sits in a phone frame (dynamic island, status
  bar, forest bezel) beside a branded showcase panel; on phones it runs full-screen. All pages
  are single-column phone-native layouts with an app-bar header and bottom tab bar.

## Motion signature

Page fade/rise via `AnimatePresence`, timeline items staggering in chronological order,
count-up/ring animations, spring drawer-free tab bar (`parent-bottom-active`) and sidebar
(`parent-sidebar-active`) pills, hover-lift polaroids, toast pops. Reduced-motion respected.

## Simplification pass (v2)

- Today: compact hero + inline child card, 3-column stat strip, timeline with inline photo
  thumbnails (tap → lightbox), slim next-lesson row, horizontal photo gallery from log media.
- Attendance: smaller ring hero, inline stat dots, primary "Notify school of an absence"
  action opening a bottom sheet; absence notes list + "Reported away" calendar cells;
  decorative tip card removed.
- Notices: compact toolbar, calmer unread treatment (gradient + New badge only when unread),
  removed decorative watermark and duplicate footer meta.
- Profile: details consolidated into one list card with an Edit bottom sheet (address and
  pick-up plates), appearance + notifications merged into one preferences card.
- Shared: `PhotoLightbox` portaled into `#app-layer`; overlays stay inside the phone frame.
