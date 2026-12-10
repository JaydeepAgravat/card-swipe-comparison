# react-native-deck-swiper 2.0.19: source audit

What the code says. Anything marked **To test** is a reading of the code that still needs a run on a device before it goes into the matrix. Line links: [Swiper.js at tag 2.0.19][src].

[src]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js

## How it works

- A class component using React Native's `PanResponder` and `Animated` ([L1–2][L1]). No native dependencies. Runtime dependencies: `lodash` and `prop-types`.
- **Drag:** each move event runs on the JavaScript thread and goes through `Animated.event` with `useNativeDriver: false` ([L201][L201]). So the card moves only when JavaScript handles the touch. `onSwiping` is called on every move ([L154][L154]).
- **State during a drag:** every move calls `setState` for the label direction ([L177–187][L177]) and, past a 5 pt dead zone, for `slideGesture` ([L196][L196]). `shouldComponentUpdate` re-renders only when the label direction changes ([L67–81][L67]).
- **Fly-out and spring back** use `useNativeDriver: true` ([L351][L351], [L424][L424]), so they run on the UI thread once started. **To test:** the same `pan` value is driven by JavaScript during the drag and natively in the fly-out.
- **Size:** cards are sized from the window, minus margins ([L94–112][L94]), not from the layout the deck is placed in. Thresholds default to the window width / 4 and height / 5 ([L957][L957], [L1031][L1031]).

## Gestures

- **Commit by distance only.** A release commits if it passed `horizontalThreshold` or `verticalThreshold` ([L260–268][L260]). Release speed is never read: there is no flick.
- Direction: whichever threshold was passed, horizontal checked first ([L337–344][L337]).
- Disabled direction: the card springs back ([L222–243][L222]); its label is hidden ([L834–838][L834]).
- `horizontalSwipe={false}` zeroes horizontal movement ([L141–147][L141]). `verticalSwipe={false}` is checked in `onMoveShouldSetPanResponderCapture` ([L125–133][L125]), but `onStartShouldSetPanResponder` already claims every touch ([L122][L122]). **To test:** whether a parent ScrollView still scrolls on a vertical drag.
- **No dragging during a fly-out.** `panResponderLocked` is set when a swipe starts ([L416][L416]) and cleared only when the index moves, after the animation ([L571][L571]). A release during that time resets the card ([L247–258][L247]).
- **Tap:** `onTapCard(index)` fires on a release that never left the dead zone ([L279–281][L279]).

## Swipes from code and undo

- `swipeLeft/Right/Top/Bottom()` call `swipeCard` with the threshold as the end point ([L374–408][L374]). They return nothing and do not check `panResponderLocked`. **To test:** three quick presses.
- Fly-out distance: the release point times 7 ([L16][L16], [L420–421][L420]), over `swipeAnimationDuration` ms (default 350, [L1026][L1026]).
- `swipeBack(cb)`: brings the last card back from where it left, if `swipeBackCard` is on (it renders the previous card, [L730][L730], [L808–820][L808]). History is an array with no limit ([L443–445][L443]).
- `jumpToCardIndex(i)` ([L541–545][L541]).

## Callbacks

- `onSwiped(index, card)` and then the direction callback, **after** the fly-out ([L425–438][L425], [L556–563][L556]). `onSwiped` gets no direction.
- The bundled typings (`index.d.ts`) declare `onSwiped(cardIndex)` and the direction callbacks with the index only; the code also passes the card. TypeScript users must look the card up themselves or cast.
- `onSwipedAll` when a finite deck runs out; cards added in it are picked up ([L512–524][L512]).
- `onSwipedAborted` when a drag springs back ([L359][L359]). `dragStart` / `dragEnd` ([L208][L208], [L246][L246]). No index-change callback.

## Cards and data

- Renders `stackSize` cards (default **1**, [L1025][L1025]), plus the previous card if `swipeBackCard` is on ([L782–806][L782]). `renderCard` runs for each visible card on every render ([L767][L767]).
- **`cards` changes** are compared with a deep `lodash.isEqual` on every update ([L70][L70]). The position is a plain index ([L18–23][L18]): **To test:** prepending a card shifts which card is on top.
- **`cardIndex` changes after mount**: there is no `componentDidUpdate` or `getDerivedStateFromProps`, so the new value is not applied. **To test.**
- After each swipe, new `Animated.Value`s are created for the stack ([L546–559][L546]).

## Look

- Stack: `stackSize`, `stackScale` (percent, default 3), `stackSeparation` (default 10) ([L1023–1025][L1023]). Rotation from `inputRotationRange` / `outputRotationRange` (±10° at half the window width, [L979][L979], [L997][L997]).
- Overlay labels: a `{ title, style }` object or an `element` per direction ([L822–862][L822]). They fade in only if `animateOverlayLabelsOpacity` is on ([L616–618][L616]).
- Optional card opacity fade (`animateCardOpacity`, [L622–625][L622]). `children` rendered behind or on top of the deck ([L736–752][L736]).

## Found while building the comparison app (React Native 0.88.2, Expo SDK 58)

- **Unmounting the deck crashes the app.** `componentWillUnmount` calls `InteractionManager.runAfterInteractions` ([L89–91][L89]). React Native 0.88 removed `InteractionManager`; in a release build the call throws `TypeError: Cannot read property 'runAfterInteractions' of undefined` and the app quits (simulator log, `results/`). Leaving the screen that holds the deck is enough. Earlier React Native versions were not tested here. No issue about it was open on GitHub on 2026-12-10.
- **`swipeBack()` also calls `onSwiped`**, with the index of the card that was on top before the undo, then the `swipeBack` callback (`decrementCardIndex` calls `onSwipedCallbacks`, [L529–539][L529]). Code that counts swipes in `onSwiped` counts an undo as a swipe.

- **Making `cards` shorter can throw.** With `swipeBackCard` on, the previous card's index is kept in state ([L18–22][L18]) and not recomputed when `cards` changes. Going from 50 cards to 3 at index 0 leaves it at 49, so `renderSwipeBackCard` calls `renderCard(undefined)` and `keyExtractor(undefined)` ([L808–820][L808]). A `keyExtractor` written to the typings (`card => card.id`) throws and the app quits. The comparison app's `keyExtractor` tolerates `undefined` so this bug does not decide other rows.
- **To test:** in a vertical scroll view with `verticalSwipe={false}`, a vertical drag on the card scrolled the parent and also fired `onSwipedAborted` and `onTapCard` once each (seen once, iOS simulator).

## Seen in recorded runs (2026-12-10, simulator and emulator)

- f11 flick: No on Android (FFF), as the source says (commit by distance only). f13 prepend: No on both (the top card is tracked by index). f15 leave screen: No on both (the InteractionManager crash on unmount).

## Not present

No accessibility props or actions. No reduced-motion handling. No right-to-left handling. TypeScript types are bundled (`index.d.ts`).

[L1]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L1-L2
[L16]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L16
[L18]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L18-L23
[L67]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L67-L81
[L70]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L70
[L89]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L89-L91
[L529]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L529-L539
[L94]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L94-L112
[L122]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L122
[L125]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L125-L133
[L141]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L141-L147
[L154]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L154
[L177]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L177-L187
[L196]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L196-L198
[L201]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L201
[L208]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L208
[L222]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L222-L243
[L246]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L246
[L247]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L247-L258
[L260]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L260-L268
[L279]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L279-L281
[L337]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L337-L344
[L351]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L346-L360
[L359]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L359
[L374]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L374-L408
[L416]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L416
[L420]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L420-L421
[L424]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L418-L424
[L425]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L425-L438
[L443]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L443-L445
[L512]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L512-L524
[L541]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L541-L545
[L546]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L546-L559
[L556]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L556-L563
[L571]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L565-L576
[L616]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L616-L618
[L622]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L622-L625
[L730]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L730
[L736]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L736-L752
[L767]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L767
[L782]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L782-L806
[L808]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L808-L820
[L822]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L822-L862
[L834]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L834-L838
[L957]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L957
[L979]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L979
[L997]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L997
[L1023]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L1023-L1025
[L1025]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L1025
[L1026]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L1026
[L1031]: https://github.com/webraptor/react-native-deck-swiper/blob/ecfc88b423130cba393f2439471f545155efbfb9/Swiper.js#L1031
