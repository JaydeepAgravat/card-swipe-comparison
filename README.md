# Card swipe libraries compared

A reproducible comparison of three card swipe libraries:

- [react-native-deck-swiper](https://github.com/webraptor/react-native-deck-swiper) 2.0.19, for React Native
- [rn-swiper-list](https://www.npmjs.com/package/rn-swiper-list) 3.0.0, for React Native
- nitro-ui-card-swipe 0.1.0, for NitroUI

**Written by the author of nitro-ui-card-swipe.** Bias is possible. That is why every cell names the flow, result or source reading behind it, the method was committed before the runs (with every later change listed as an amendment, including two made after results were seen), and corrections are welcome ([CORRECTIONS.md](CORRECTIONS.md)).

**The most important row:** the two React Native libraries work in any React Native or Expo app. nitro-ui-card-swipe works only in NitroUI apps, a young (0.x) framework. If your app is React Native, nitro-ui-card-swipe is not an option for you, whatever the rest of the table says.

## Results

**[MATRIX.md](MATRIX.md)** has the results. Read its first section before the tables.

This edition has **no physical-phone runs**: everything comes from the iOS simulator and the Android emulator ([DEVICES.md](DEVICES.md)). Feature and stress checks are there; performance (frame times, hitches, CPU) is not measured, because the method allows it only on physical phones (METHODOLOGY, amendment 6).

| | |
|---|---|
| [SOURCES.md](SOURCES.md) | Exact versions, checksums, where the code was read |
| [audit/](audit) | What each library's code does, with line references |
| [METHODOLOGY.md](METHODOLOGY.md) | How everything is tested and read, fixed before measuring |
| [MATRIX.md](MATRIX.md) | The results |
| [DEVICES.md](DEVICES.md) | The simulator and emulator used |
| [results/](results) | Raw results: flow marks and logs, stress readouts, build hashes |
| [CORRECTIONS.md](CORRECTIONS.md) | Every change to a published cell |
| `scripts/fetch-sources.sh` | Download the same versions and check them yourself |
| [apps/](apps) | The three apps: same screens (`shared/SPEC.md`), only the library differs |
| [flows/](flows) | The Maestro flows, one file per matrix row, the same for all three apps |
| `scripts/run-flows.sh`, `scripts/stress-android.sh` | Rerun the flows and the Android stress checks |
