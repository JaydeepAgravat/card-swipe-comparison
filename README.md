# Card swipe libraries compared

A reproducible comparison of three card swipe libraries:

- [react-native-deck-swiper](https://github.com/webraptor/react-native-deck-swiper) 2.0.19, for React Native
- [rn-swiper-list](https://www.npmjs.com/package/rn-swiper-list) 3.0.0, for React Native
- nitro-ui-card-swipe 0.1.0, for NitroUI

**Written by the author of nitro-ui-card-swipe.** Bias is possible. That is why every cell links to the code or test behind it, the method is committed before any measurement, and corrections are welcome (see CORRECTIONS.md once published).

**The most important row:** the two React Native libraries work in any React Native or Expo app. nitro-ui-card-swipe works only in NitroUI apps, a young (0.x) framework. If your app is React Native, nitro-ui-card-swipe is not an option for you, whatever the rest of the table says.

## Status

Phase 2 of 7: the method is written and tagged (`method-v1`). Nothing has been measured on a device for this comparison yet.

| | |
|---|---|
| [SOURCES.md](SOURCES.md) | Exact versions, checksums, where the code was read |
| [audit/](audit) | What each library's code does, with line references |
| [METHODOLOGY.md](METHODOLOGY.md) | How everything is tested and read, fixed before measuring |
| [MATRIX-DRAFT.md](MATRIX-DRAFT.md) | First matrix, from the source only. Not final |
| `scripts/fetch-sources.sh` | Download the same versions and check them yourself |

Next: the method (rows, metrics, devices, runs) is written down and tagged before any measurement. Then three example apps (two Expo, one NitroUI) with the same cards and the same Maestro flows.
