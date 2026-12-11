# Card swipe libraries compared

react-native-deck-swiper 2.0.19, rn-swiper-list 3.0.0 and nitro-ui-card-swipe 0.1.0, by the author of nitro-ui-card-swipe. How every cell was produced is in [METHODOLOGY.md](METHODOLOGY.md), fixed before the runs (tag `method-v1`). Later changes are listed there as amendments; two of them (5 and 7) were made after results were seen, and say so. Mistakes and later changes go into [CORRECTIONS.md](CORRECTIONS.md).

The nitro-ui-card-swipe column was measured on a pre-release tarball of 0.1.0. The version published on npm differs from it in two files, the fix for a bug this comparison found (amendment 10).

**Read this first:**

- **No physical phones.** Every result comes from the iPhone 17 Pro simulator (iOS 26.5) or the Pixel 10 emulator (Android 17), listed in [DEVICES.md](DEVICES.md). Nothing here is a performance result: section D is empty on purpose (amendment 6).
- **nitro-ui-card-swipe works only in NitroUI apps.** If your app is a React Native or Expo app, it is not an option for you, whatever the rest of this page says.
- **The author wrote one of the three.** The method, the apps, the flows and the raw results are all here so you can check or rerun them. Where nitro-ui-card-swipe is worse, it says so in the same words as for the others.
- No scores, no ranking, no winner.

Legend: **Yes** · **No** · **Partial** (see the note) · **not tested** · **n/a**. "Source" means read from the library's code (see [audit/](audit/)), not run. "sim" is the iOS simulator, "emu" the Android emulator.

## The first thing to know

| | react-native-deck-swiper 2.0.19 | rn-swiper-list 3.0.0 | nitro-ui-card-swipe 0.1.0 |
|---|---|---|---|
| Works in React Native / Expo apps | Yes | Yes | **No** (NitroUI apps only) |
| Works in NitroUI apps | No | No | Yes |
| npm downloads, 2026-11-10 to 2026-12-09 | 85,046 | 56,609 | 0 (not yet published) |
| Most serious problem found here | Crashes when the deck unmounts on React Native 0.88 (f15) | On the Android emulator only the first drag swipe commits (f16; cause unconfirmed, see audit), and 5,000 cards run out of memory; deck-finished callback keeps firing (f10) | Fly-outs stop on Android while JavaScript is busy (source); 3rd quick swipe from code refused |

## A. Project

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| What the app needs | nothing else | react-native-gesture-handler, Reanimated, worklets | the whole NitroUI framework (0.x), no React Native |
| Declared peer ranges | none | `*` for each | `nitro-ui-renderer >=0.4.0 <0.5.0`, `react >=19` |
| TypeScript types bundled | Yes | Yes | Yes |
| License | ISC | MIT | MIT |
| Last release (npm) | 2025-08-12 | 2025-10-19 | not yet |
| Tested on a physical phone by us | No | No | No |
| Expo Go | not tested | not tested | No |
| React Native Web | not tested | not tested | No |

## B. Features

Rows marked with a flow number (f01 to f16) were run: release builds of tag `apps-v1`, 3 runs per flow on each platform, Yes means 3 passes in a row ([results/2026-12-10/](results/2026-12-10/); f16 in [results/2026-12-11/](results/2026-12-11/f16-three-drags.md); flows in [flows/](flows/)). The other rows are from the source.

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| Swipe in 4 directions (f01-f04) | Yes | Yes | Yes |
| Three drag swipes in a row (f16, added by amendment 7) | Yes | **Partial: on emu only the first drag commits** (3 of 3 runs); Yes on sim | Yes |
| Disable one direction (f08) | Yes | Yes | Yes |
| Turn off one axis, so a parent scroll view scrolls (f14) | Yes | Partial: no axis prop; parent scrolled on emu, not on sim | Yes |
| Commit by distance | Yes | Yes, except a drag with exactly zero vertical movement (audit) | Yes |
| Short fast flick commits (f11) | emu: No; sim: not checked | emu: No with defaults (opt-in `swipeVelocityThreshold`); sim: not checked | emu: Yes; sim: not checked |
| Thresholds settable | Yes | Yes (via ranges) | Yes |
| Overlay labels per direction, as any view | Yes | Yes | Yes |
| Swipe from code (f05) | Yes | Yes | Yes |
| Undo (f06) | Yes (needs `swipeBackCard`) | Yes | Yes. A `cards` change keeps the history by key; a card removed from `cards` drops out of it (source, published 0.1.0; the tested pre-release build cleared it: see CORRECTIONS) |
| Jump to index (f07) | Yes | No | Yes |
| Change start index after mount | not tested (source: ignored) | not tested (source: no) | not tested (source: yes, jumps; cards in flight land with their callbacks; undo history cleared. Published 0.1.0; the tested pre-release build dropped the cards in flight: see CORRECTIONS) |
| Infinite deck | Yes (source) | Partial (source: `loop` wraps around only in the code path for swipes from code; gesture swipes do not go through it) | Yes (source) |
| Deck-finished callback fires once (f10) | Yes | **No: keeps firing**: `All:` about 520 to 570 at the check, 3 of 3 runs, sim and emu (with this repo's adapter: stable `data`, an inline callback that updates React state) | Yes |
| Append cards at the end | Yes (source) | Yes (source) | Yes (source) |
| Prepend keeps the top card (f13) | No (top card tracked by index) | No (top card tracked by index) | Yes |
| Tap on card (f12) | Yes (index) | Yes (no index) | Yes (index) |
| Aborted-swipe callback (f09) | Yes | No | Yes |
| Deck screen can be left, deck unmounts (f15) | **No: the app crashes** (`InteractionManager`, removed in React Native 0.88) | Yes | Yes |
| Drag start / end callbacks | Yes | Yes | Yes |
| Per-frame drag callback | Yes (x, y) | Yes (no values) | Yes (x, y) |
| Index-change callback | No | Yes | Yes |
| Callbacks fire | after the fly-out | at release | after the fly-out, plus `onSwipeCommit` at release |
| Callback passes the item | Yes | No (index only) | Yes |
| Stack size, scale, offset settable | Yes | Partial (count only; scale fixed at 0.07) | Yes |
| Rotation settable | Yes | Yes | Partial (max angle only) |
| Per-direction spring configs | No | Yes | No |
| Flip card | No | **Yes** | No |
| Children around the deck (`children`) | Yes | No | No |
| Card size from the deck's layout | No (window) | No (screen, for ranges) | Yes |
| Accessibility actions | No | No | No |
| Respects reduce motion | No | No (forced off) | No |
| Right-to-left aware | No | No | No |

## C. Behavior under stress

Simulator and emulator only, one run each unless stated ([results/2026-12-11/](results/2026-12-11/), scripts in [scripts/](scripts/)). Timings are indicative, not performance results.

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| Three `swipe right` calls 50 ms apart (sim) | 3 swiped | 3 swiped | **2 swiped**: the 3rd returns `false` (at most 2 cards in flight, documented) |
| Three `swipe right` calls 50 ms apart (emu) | 3 swiped | 3 swiped | **2 swiped** (same) |
| 5,000 cards, first card shown (sim, 3 runs) | 14 to 16 ms | **9.7 to 9.9 s** | 25 to 31 ms |
| Cards mounted for 5,000 items (source only, amendment 8) | `stackSize` + 1 | **all 5,000** (`prerenderItems` only hides them) | 4 (recycled slots) |
| Drag the next card 100 ms after a release (emu) | No: 1 swiped (input locked until the fly-out ends, source) | not measurable: on emu a second drag never commits (f16) | Yes: 2 swiped |
| Prepend 100 ms after a swipe from code (emu) | Top card kept by index: the next swipe reported `p0` **again** | Same: the next swipe reported `p0` **again** | Top card kept, and `p0`'s `onSwiped` fires (published 0.1.0; the tested pre-release build lost it: see CORRECTIONS) |
| 5,000 cards, first card shown (emu, 3 runs) | 52 to 54 ms | **crashed: out of memory** (3 of 3) | 28 to 121 ms |
| Memory after 500 drags on the 5,000-card deck (emu, total PSS of the whole app: framework, renderer and library; one run, no forced GC; not a library-only number) | 74.5 MB, 140.5 at 100, 169.2 at 500 | n/a (crashes on this deck) | 75.3 MB, 132.4 at 100, 139.7 at 500 |
| Android animator scale 0× and 5×, 20 drags each (emu) | 20 of 20 at both | not measurable (f16) | 20 of 20 at both |
| JavaScript blocked: does the drag keep moving | not measured; source: no (drag runs on JavaScript) | not measured; source: yes (UI-thread worklets) | not measured; source: no (NitroUI runs JavaScript on the main thread) |
| JavaScript blocked: does the fly-out keep moving | not measured; source: yes (native driver) | not measured; source: yes | not measured; source: **no on Android** (NitroUI animators stop), yes on iOS |
| Native memory kept per swipe, Android | not measured | not measured | native heap level after warm-up; total memory (PSS) up about 1.3 MB per 100 swipes, cause not traced (the package's own benchmark, emu, after a forced GC) |
| Memory after 500 swipes, iOS | not measured | not measured | not measured |

## D. Performance

**Not measured in this edition.** The method allows frame times, hitches, CPU and time-to-first-card only from physical phones (METHODOLOGY 2 and 6, amendment 6), and this edition has none. Numbers between React Native apps and the NitroUI app would compare whole stacks (framework, renderer and library), not just the libraries.

## Where the evidence is

- Source readings with line references: [audit/](audit/).
- Flow results, logs and failure screenshots: [results/2026-12-10/](results/2026-12-10/) (failure recordings are kept locally; the logs are here).
- Stress results: [results/2026-12-11/](results/2026-12-11/).
- Builds used: [results/2026-12-10/BUILDS.md](results/2026-12-10/BUILDS.md), from the apps in [apps/](apps/) at tag `apps-v1`.
