# rn-swiper-list 3.0.0: source audit

What the code says, read from the npm tarball's `src/` (on unpkg: [Swiper.tsx][sw], [SwiperCard/index.tsx][card], [hooks/useSwipeControls.ts][hook], [index.ts][types]). Line numbers refer to those files. **To test** marks a reading that needs a device run before it goes into the matrix.

[sw]: https://unpkg.com/rn-swiper-list@3.0.0/src/Swiper.tsx
[card]: https://unpkg.com/rn-swiper-list@3.0.0/src/SwiperCard/index.tsx
[hook]: https://unpkg.com/rn-swiper-list@3.0.0/src/hooks/useSwipeControls.ts
[types]: https://unpkg.com/rn-swiper-list@3.0.0/src/index.ts

## How it works

- Function components on **react-native-gesture-handler**, **Reanimated** and **react-native-worklets**. They are listed as both `dependencies` and `peerDependencies`, all at `*` (any version). Versions to install are therefore the app's choice; the comparison app pins them.
- **Drag runs on the UI thread.** `Gesture.Pan().onUpdate` writes shared values in a worklet ([card] 224–249); card transforms come from `useAnimatedStyle` ([card] 363–394). A busy JavaScript thread should not stop a drag or a fly-out. **To test** (stress row "JS blocked").
- `onSwipeActive` is sent to the JavaScript thread on every drag frame when you pass it ([card] 228). It gets no arguments.
- **Size:** distance ranges default to a third of the screen (`Dimensions.get('screen')`, [sw] 15, 42–53), not the deck's own size.

## Rendering

- **Every item in `data` is mounted.** `data.slice(initialIndex).map(...)` renders one `SwiperCard` per remaining item ([sw] 144–222), each with a `GestureDetector` and several animated styles. `prerenderItems` only sets far cards' opacity to 0 ([card] 366–374); they stay mounted. A ref is created per item ([hook] 31–38). **To test:** views mounted and time to first card for 5,000 items.
- `prerenderItems` defaults to `data.length - 1` ([sw] 28): with default settings every card is visible in the stack, not only the top few. The comparison app sets it to 3 to match the others.
- Cards behind scale down 0.07 each ([card] 375). That value is fixed: no prop for scale or vertical offset.
- Scale and rotation are on the same view ([card] 383–392).

## Gestures

- **Distance commit:** the drag must reach the end of `translateXRange` (default ±screen width / 3), or vertically beyond screen height / 3 ([card] 233–248).
- **Velocity commit:** only if `swipeVelocityThreshold` is set; it has no default ([sw] 70, [card] 293). It commits in the direction of the release velocity, horizontal checked first, without comparing it with the drag direction ([card] 293–317). **To test:** a flick back toward the center.
- **Two `onFinalize` handlers** are chained on the pan gesture ([card] 250 and 288). **To test** which one runs (and whether `onSwipeEnd` fires once or twice).
- Disabled direction: that branch is skipped and the card springs back ([card] 266–285, 353–360).
- No `horizontalSwipe` / `verticalSwipe` props and no gesture offsets set. **To test:** inside a vertical ScrollView.
- **Next card draggable at once:** a commit increments `activeIndex` immediately ([card] 100, 118, 136, 154), and the next card's pan checks only `activeIndex` ([card] 226–227).
- Tap: `onPress()` with no index ([card] 213–217), raced against the pan ([card] 430).

## Swipes from code and undo

- `swipeLeft/Right/Top/Bottom()` on the ref ([sw] 102–111) return nothing.
- **To test, possible double step:** the ref method calls the card's `swipeRight()`, which schedules `activeIndex.value++` on the UI thread ([card] 95–101), and then `updateActiveIndex()`, which increments `activeIndex` again ([hook] 40–51, 53–60). Gesture swipes take only the first path.
- `swipeBack()` springs the previous card back to the center ([hook] 97–117, [card] 165–178), with any number of steps.
- `loop`: handled only in `updateActiveIndex`, the ref path ([hook] 42–47), where it springs every card back at once. **To test:** looping after gesture swipes.
- No jump-to-index method. `initialIndex` is read at mount ([sw] 79–83).

## Callbacks

- Direction callbacks `onSwipeLeft(index)` etc. fire **at release**, before the fly-out ([card] 94, 112, 130, 148). They get the index, not the item.
- `onIndexChange(index)` and `onSwipedAll()` come from animated reactions on `activeIndex` ([sw] 113–136).
- `onSwipeStart`, `onSwipeEnd` ([card] 222, 253, 291).
- No aborted-swipe callback.

## Cards and data

- `keyExtractor(item, index)` ([sw] 151).
- **`data` changes:** refs are rebuilt ([hook] 31–38); `activeIndex` is not moved. **To test:** prepending an item.

## Look

- Overlay labels: a component per direction ([types] 62–65), opacity interpolated per direction with configurable ranges ([card] 435–470, `OverlayLabel.tsx`).
- Rotation: `rotateInputRange` / `rotateOutputRange`, default ±π/20 rad (9°) at a third of the screen width ([sw] 44–45).
- **Flip card:** `FlippedContent` and `flipCard()`, around x or y ([card] 180–185, 396–428). Not in the other two libraries.
- Per-direction spring configs for fly-outs and returns ([sw] 61–66).

## Seen in trial runs (iOS simulator, not yet recorded results)

- **5,000 items:** the first card appeared after about 39.5 s (one trial, simulator, release build). Consistent with every item being mounted. To be measured on the phones.
- **Prepending an item** moved the top card: after two swipes and a prepend, the next swipe took `p1`, not `p2` (3 of 3 trials). Matches the source: `activeIndex` is not adjusted when `data` changes.
- **Vertical drag inside a scroll view** did not scroll the parent, with top and bottom swipes disabled (3 of 3 trials). Matches the source: there is no axis option.
- **Three quick button presses** swiped three cards, `Index: 3` (one trial). The possible double step from the source reading did not show here.

## Seen in recorded runs (2026-12-10, simulator and emulator)

- **`onSwipedAll` keeps firing after the last card.** It does not fire once: on a 3-card deck the readout showed `All: 574` (iOS) and `All: 517` (Android) at the f10 check, 3 of 3 runs on each. With drag swipes on iOS it went from 1,307 to 2,193 in 5 s while the finished deck was on screen, about 177 calls a second. Source: the reaction in `Swiper.tsx` L113-123 calls `onSwipedAll` whenever it runs and `activeIndex >= data.length`, without comparing with the previous value. Our adapter passes a stable `data` array (React state) and an ordinary inline callback. Not reported upstream as of 2026-12-10 (searched the issues for `onSwipedAll`).
- **Scroll screen:** a vertical drag scrolled the parent on Android (f14 PPP) but not on iOS (f14 FFF).
- **5,000 items, first card:** 9.7 to 9.9 s on the iOS simulator (3 runs, 2026-12-11), on the Android emulator the app crashed instead (below). The 49 ms recorded on 2026-12-10 was not this app: after the crash the runner read deck-swiper's screen, which was behind it. Cause from the source: `Swiper` renders a `SwiperCard`, with its `renderCard` content, for every item (`Swiper.tsx` L144-218); `prerenderItems` only animates the hidden cards' opacity to 0 (`SwiperCard/index.tsx` L363-373). So all 5,000 cards mount. The view-tree dumps (Maestro, uiautomator) list only the 3 visible cards for every app, because they skip views with opacity 0; they cannot count mounted views.

- **5,000 items on Android: the app crashes** with `java.lang.OutOfMemoryError` ("giving up on allocation because <1% of heap free after GC", growth limit 192 MB) about 10 s after the deck opens (Pixel 10 emulator, 2 GB RAM, 2026-12-11, logcat). Follows from every card mounting. A phone with a larger heap limit may get further; not tested.
- **A drag with exactly zero vertical movement never commits.** With `translateY` exactly 0, `interpolate(translateY, ...)` returns an integer, so the release code (`SwiperCard/index.tsx` L250-283) takes the vertical branch, finds no vertical direction and springs back. `adb shell input swipe` with the same start and end y: 0 of 4 committed; with 20 px of drift: committed. A finger almost always drifts, so this matters mostly for scripted input. The stress script uses a 20 px drift for all three apps.

- **On Android only the first drag swipe commits (f16).** After one card is dragged off, later drags on the same deck never commit; swipes from code still work. Android emulator: f16 FFF (Maestro) and 0 of 9 later `adb` drags with different speeds, drift and heights; iOS simulator: f16 PPP. Cause not confirmed. A possible one: the swiped card stays on top (`zIndex: -index`, `SwiperCard/index.tsx` L382), only moved away by a transform. Upstream issue #31 ("On Android the card is stuck, can not swipe", closed 2024-12-14) describes the same symptom; the maintainer suggested wrapping the component in a view can cause it. Our deck sits in a sized `View`, as the method requires for all three apps. If a setup without it works, it is added as a second configuration (METHODOLOGY 3).

## Not present

No accessibility props or actions. Animations set `reduceMotion: ReduceMotion.Never` ([card] 98 and others), so they run even when the system's reduce motion setting is on. No right-to-left handling. TypeScript types are bundled; they import a type from a Reanimated internal path ([types] 4).
