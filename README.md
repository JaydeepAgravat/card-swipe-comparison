# Card swipe libraries compared

A reproducible comparison of three card swipe libraries:

- [react-native-deck-swiper](https://github.com/webraptor/react-native-deck-swiper) 2.0.19, for React Native
- [rn-swiper-list](https://www.npmjs.com/package/rn-swiper-list) 3.0.0, for React Native
- nitro-ui-card-swipe 0.1.0, for NitroUI

**Written by the author of nitro-ui-card-swipe.** Bias is possible. That is why every cell links to the code or test behind it, the method is committed before any measurement, and corrections are welcome (see CORRECTIONS.md once published).

**The most important row:** the two React Native libraries work in any React Native or Expo app. nitro-ui-card-swipe works only in NitroUI apps, a young (0.x) framework. If your app is React Native, nitro-ui-card-swipe is not an option for you, whatever the rest of the table says.

## Status

Phase 3 of 7 done: the three apps are frozen at tag `apps-v1`, and the feature flows have been recorded on the iOS simulator and Android emulator (`MATRIX-DRAFT.md`, section E). Next: the physical phones (phase 4). Nothing has been measured on a physical phone yet.

| | |
|---|---|
| [SOURCES.md](SOURCES.md) | Exact versions, checksums, where the code was read |
| [audit/](audit) | What each library's code does, with line references |
| [METHODOLOGY.md](METHODOLOGY.md) | How everything is tested and read, fixed before measuring |
| [MATRIX-DRAFT.md](MATRIX-DRAFT.md) | First matrix, from the source only. Not final |
| `scripts/fetch-sources.sh` | Download the same versions and check them yourself |
| [apps/](apps) | The three apps: same screens (`shared/SPEC.md`), only the library differs |
| [flows/](flows) | The Maestro flows, one file per matrix row, the same for all three apps |
