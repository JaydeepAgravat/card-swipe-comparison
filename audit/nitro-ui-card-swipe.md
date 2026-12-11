# nitro-ui-card-swipe 0.1.0: source audit

Our own package, read with the same questions as the other two. Files are `package/src/` in the nitro-ui-card-swipe repo at commit `8ef1f76`; links will point to GitHub once it is public. **To test** marks readings that still need a device run in the comparison apps.

## How it works

- **Runs only in NitroUI apps** (`nitro-ui-renderer` 0.4.x). Not in React Native, Expo or on the web. No native code of its own; no other dependencies.
- **Drag:** a NitroUI pan recognizer on the deck container calls TypeScript on every frame (`Engine.ts` 285–300). In NitroUI, JavaScript runs on the main thread, so this is the thread that draws. Each frame writes to the native views through refs: 7 native calls with a stack of 3, 3 past the threshold. No React render and no allocation during a drag (unit tests B2 and B4).
- **Fly-outs and springs** are NitroUI animators. **On Android they stop while JavaScript is busy**, because NitroUI runs them on that same thread. On iOS they keep going. We expect to lose the "JS blocked" stress row on Android.
- **Android memory:** each NitroUI animator keeps about 1 KB of native memory after it ends; a swipe uses 3. Measured: about 0.47 MB per 100 swipes (bench/results.md, B14).
- **Size:** from the deck's own layout, not the window. Thresholds default to a quarter of its width and a fifth of its height.

## Rendering

- Mounts `stackSize + 1` cards (default 3 + 1), recycled by slot (`CardSwipe.tsx` 128). The same for 5 or 5,000 items.
- A card is either rotated (top) or scaled (behind), never both.

## Gestures

- **Commit:** past the distance threshold, or a flick faster than `swipeVelocityThreshold` (default 800 pt/s) in the direction of the drag (`logic/decide.ts`). A flick back toward the center springs back.
- Disabled direction springs back; its label never shows.
- `horizontalSwipe={false}` / `verticalSwipe={false}`: a drag along the turned-off axis never begins, so a parent ScrollView gets it (`Engine.ts` 137–144). Passed on device (Maestro `scroll.yaml`).
- **Next card draggable at release**, up to 2 cards flying (`Engine.ts`, `MAX_FLIGHTS`).
- Tap: `onTapCard(index)`; the tap recognizer is on only when you pass it (`CardSwipe.tsx` 272).

## Swipes from code and undo

- `swipeLeft/Right/Top/Bottom()` return `false` when refused: finger down, 2 cards flying, nothing left (`Engine.ts` 354–357). They work in disabled directions, as in react-native-deck-swiper.
- `swipeBack()` brings the last card back from where it left; history of 20 (`Engine.ts` 461–472). Refused while anything moves.
- `jumpToCardIndex(i)`; a later `cardIndex` prop also jumps (`CardSwipe.tsx` 302–313).

## Callbacks

- `onSwipeCommit(direction, index, card)` at release; `onSwiped(index, card, direction)`, the direction callback, `onIndexChange` and `onSwipedAll` **after the card has left the screen**, in swipe order.
- `onSwipedAborted`, `onDragStart`, `onDragEnd`, `onSwiping(x, y)`.

## Cards and data

- `cards` changes keep the top card by `keyExtractor` and fire `onIndexChange` if its index moved (`CardSwipe.tsx` 276–300, 315–319). Passed on device (Maestro `cards-change.yaml`).

## Look

- `stackSize`, `stackScale`, `stackSeparation`, `maxRotation`, `swipeAnimationDuration`, one `resetSpring`. Labels: any view per direction, opacity in 20 steps.

## Seen in trial runs (not yet recorded results)

- **A swipe's `onSwiped` is lost when `cards` changes during its fly-out.** Right, then Prepend 100 ms later (Android emulator, 2026-12-11): the deck kept the right top card (`p1`), but the swipe of `p0` never reached `onSwiped` (`Swiped: 0`). Cause: when the top card's position moves, `CardSwipe.tsx` L290-295 calls `engine.resetTo()`, which drops cards in flight without callbacks (`Engine.ts` L157-161). `onSwipeCommit` (at release) did fire. A bug, reported in the matrix as a loss. `resetTo` also clears the undo history, and it runs on every `cards` change that moves the top card and on every `cardIndex` change (`CardSwipe.tsx` L291, L304).
- **Three quick swipes from code move two cards (s01-triple).** `MAX_FLIGHTS = 2` (`Engine.ts` L76): a third `swipe()` while two cards are still flying returns `false` and does nothing (L362). The other two packages swiped all 3. This is documented (CHANGELOG, `guides/buttons-and-undo.mdx`), but it is still a difference, and the matrix shows it as one.
- **Lost taps on Android, not reproduced.** In two trial runs the Home screen's `Deck` button ignored Maestro's tap. Both runs started right after earlier Maestro runs had been killed mid-flow. With a fresh Maestro session the same flow passed 3 of 3, and 6 of 6 direct `adb shell input tap` taps after `pm clear` worked. Recorded as a harness error; the recorded runs will show whether it comes back.

## Not present

No flip card. No per-direction spring configs. No web. No accessibility props or actions. No reduced-motion handling. No right-to-left handling (left and right are physical directions). Not yet run on a physical phone. 0 users.
