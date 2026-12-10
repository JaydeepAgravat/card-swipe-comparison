# Matrix draft (phase 1: source only)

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
| Turn off one axis (for a parent scroll view) | Partial: prop exists, **?** whether the parent scrolls | No prop | Yes (passed on device) |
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
| Deck-finished callback | Yes | Yes | Yes |
| Append cards at the end | Yes | **?** | Yes |
| `cards` change keeps the top card | **?** (source: by index) | **?** (source: by index) | Yes (passed on device) |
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
| Three quick button presses | ? | ? | ? (source: 2 accepted, 3rd refused) |
| Cards mounted for 5,000 items | ? (source: `stackSize`, +1) | ? (source: all 5,000) | 4 (measured, emulator) |
| Drag keeps moving while JS is blocked | ? (source: no, drag is on JS) | ? (source: yes, UI thread) | ? (source: no, NitroUI drag is on the JS/main thread) |
| Fly-out keeps moving while JS is blocked | ? (source: yes, native driver) | ? (source: yes) | ? (expected: yes on iOS, **no on Android**) |
| Memory after 500 swipes | ? | ? | ? (emulator: +0.47 MB per 100 on Android, flat on iOS) |
| Android animator scale 0 and 5× | ? | ? | ? |

## D. Performance

Not filled. Physical phones only, release builds, per the methodology.
