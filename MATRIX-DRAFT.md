# Matrix draft (phase 1 source reading, phase 3 simulator and emulator runs)

**Not for publishing as is.** Every cell here comes from reading the code (see `audit/`). Cells marked **?** need a device run before they can say Yes or No; some marked Yes may still change when tested. The final matrix replaces this file and links each cell to a test or measurement.

Legend: **Yes** · **No** · **Partial** (see note) · **?** to test · **n/a**

## The first thing to know

| | react-native-deck-swiper 2.0.19 | rn-swiper-list 3.0.0 | nitro-ui-card-swipe 0.1.0 |
|---|---|---|---|
| Works in React Native / Expo apps | Yes | Yes | **No** (NitroUI apps only) |
| Works in NitroUI apps | No | No | Yes |
| Users (npm downloads, last 30 days) | 82,807 | 55,425 | 0 (unpublished) |

## A. Project

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| Native dependencies the app adds | none | gesture-handler, Reanimated, worklets | none (NitroUI itself) |
| Version ranges of those dependencies | n/a | `*` | n/a |
| TypeScript types bundled | Yes | Yes | Yes |
| License | ISC | MIT | MIT |
| Last release | 2025-08-12 | 2025-10-19 | not yet |
| Tested on a physical phone by us | ? | ? | **No, not yet** |
| Expo Go | ? (JS only, expected yes) | ? (depends on Expo Go's Reanimated) | No |
| React Native Web | ? | ? | No |

## B. Features

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| Swipe in 4 directions | Yes | Yes | Yes |
| Disable one direction | Yes | Yes | Yes |
| Turn off one axis (for a parent scroll view) | Yes (f14) | No prop; parent scrolled on Android, not iOS (f14) | Yes (f14) |
| Commit by distance | Yes | Yes | Yes |
| Flick (velocity) commit | No | Opt-in, any direction | Yes, default on, same direction as the drag |
| Thresholds settable | Yes | Partial (via ranges) | Yes |
| Overlay labels per direction | Yes | Yes | Yes |
| Labels as any view | Yes (`element`) | Yes | Yes |
| Swipe from code | Yes | Yes (**?** possible double step) | Yes |
| Command result (accepted or refused) | No | No | Yes |
| Undo | Yes (needs `swipeBackCard`) | Yes | Yes |
| Undo comes back from where it left | Yes | Yes | Yes |
| Jump to index | Yes | No | Yes |
| Change start index after mount | **?** (source: ignored) | No | Yes |
| Infinite deck | Yes | Partial: **?** with gesture swipes | Yes |
| Deck-finished callback | Yes | Partial: fires repeatedly (section E) | Yes |
| Append cards at the end | Yes | **?** | Yes |
| `cards` change keeps the top card | No (f13) | No (f13) | Yes (f13) |
| Tap on card | Yes (index) | Yes (no index) | Yes (index) |
| Drag start / end callbacks | Yes | Yes | Yes |
| Per-frame drag callback | Yes (x, y) | Yes (no values) | Yes (x, y) |
| Aborted-swipe callback | Yes | No | Yes |
| Index-change callback | No | Yes | Yes |
| Callbacks fire | after the fly-out | at release | after the fly-out, plus `onSwipeCommit` at release |
| Callback passes the item | Yes | No (index only) | Yes |
| Stack size, scale, offset settable | Yes | Partial (count only; scale fixed 0.07) | Yes |
| Rotation settable | Yes | Yes | Yes (max angle only) |
| Per-direction spring configs | No | Yes | No |
| Flip card | No | **Yes** | No |
| Children around the deck (`children`) | Yes | No | No |
| Card size from the deck's layout | No (window) | No (screen for ranges) | Yes |
| Accessibility actions | No | No | No |
| Respects reduce motion | No | No (forced off) | No |
| Right-to-left aware | No | No | No |

## C. Behavior under stress (all need device runs)

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| Drag the next card during a fly-out | No (source: locked until it ends) | Yes (source) | Yes (source, up to 2 in flight) |
| Three quick button presses | 3 swiped (sim/emu) | 3 swiped (sim/emu) | **2 swiped**, 3rd refused (sim/emu) |
| Cards mounted for 5,000 items | ? (source: `stackSize`, +1) | ? (source: all 5,000) | 4 (measured, emulator) |
| Drag keeps moving while JS is blocked | ? (source: no, drag is on JS) | ? (source: yes, UI thread) | ? (source: no, NitroUI drag is on the JS/main thread) |
| Fly-out keeps moving while JS is blocked | ? (source: yes, native driver) | ? (source: yes) | ? (expected: yes on iOS, **no on Android**) |
| Memory after 500 swipes | ? | ? | ? (emulator: +0.47 MB per 100 on Android, flat on iOS) |
| Android animator scale 0 and 5× | ? | ? | ? |

## E. Feature flows, recorded (2026-12-10, simulator and emulator)

Release builds of tag `apps-v1` (hashes in `results/2026-12-10/BUILDS.md`). iPhone 17 Pro simulator, iOS 26.5; Pixel 10 emulator, Android 17. Each flow ran 3 times; Yes means 3 passes in a row. Raw marks and logs: `results/2026-12-10/`. Not yet checked on physical phones.

| Flow | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| f01 Drag right | Yes | Yes | Yes |
| f02 Drag left | Yes | Yes | Yes |
| f03 Drag up | Yes | Yes | Yes |
| f04 Drag down | Yes | Yes | Yes |
| f05 Swipe from code (4 buttons) | Yes | Yes | Yes |
| f06 Undo | Yes | Yes | Yes |
| f07 Jump to index | Yes | No | Yes |
| f08 Disabled direction refuses | Yes | Yes | Yes |
| f09 Aborted-swipe callback | Yes | No | Yes |
| f10 Deck-finished callback fires once | Yes | No | Yes |
| f11 Short fast flick commits | iOS by hand (phase 4), Android No | iOS by hand (phase 4), Android No | iOS by hand (phase 4), Android Yes |
| f12 Tap on card | Yes | Yes | Yes |
| f13 Prepend keeps the top card | No | No | Yes |
| f14 Vertical drag scrolls the parent | Yes | iOS No, Android Yes | Yes |
| f15 Leave the deck screen (unmount) | No | Yes | Yes |

Notes on the No cells:

- **f07, f09 on rn-swiper-list:** the library has no jump and no aborted callback.
- **f10 on rn-swiper-list:** the callback exists but keeps firing after the last card (hundreds of times a second, see `audit/rn-swiper-list.md`).
- **f11 on react-native-deck-swiper:** commits by distance only. On rn-swiper-list flicks are off unless `swipeVelocityThreshold` is set; this test uses defaults.
- **f13:** both other packages track the top card by index, so a prepend moves it.
- **f14 on rn-swiper-list:** the parent scrolled on Android but not on iOS.
- **f15 on react-native-deck-swiper:** the app crashes on unmount on React Native 0.88 (`InteractionManager` was removed).

Stress readouts from the same run:

| | react-native-deck-swiper | rn-swiper-list | nitro-ui-card-swipe |
|---|---|---|---|
| Three `swipe right` calls 50 ms apart | 3 swiped (both) | 3 swiped (both) | **2 swiped (both)**: the 3rd returns `false`, max 2 cards in flight (documented) |
| 5,000 items, first card (ms; simulator/emulator, indicative only) | iOS 16, Android 49 | iOS 13,198, Android: **crashed** (out of memory; the 49 ms first recorded here was the wrong app, see audit) | iOS 27, Android 45 |

## D. Performance

Not filled. Physical phones only, release builds, per the methodology.
