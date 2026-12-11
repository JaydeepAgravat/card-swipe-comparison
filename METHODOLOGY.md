# Method

Committed and tagged `method-v1` before any device measurement for this comparison. Changes after that tag go in the "Amendments" section at the end, with the date and the reason, and are made before the runs they affect. Rows are never removed because of a result.

## 1. Libraries

| Library | Version | App | Framework |
|---|---|---|---|
| react-native-deck-swiper | 2.0.19 | `apps/rn-deck-swiper` | Expo, current SDK at app creation, New Architecture on (the default) |
| rn-swiper-list | 3.0.0, with the gesture-handler, Reanimated and worklets versions that SDK ships | `apps/rn-swiper-list` | same Expo SDK |
| nitro-ui-card-swipe | 0.1.0 (packed tarball until published) | `apps/nitro-card-swipe` | NitroUI 0.4.0 |

Exact versions of everything are in each app's lockfile. All dependencies are pinned exactly.

## 2. Devices

Chosen by rule, not by result:

- **One Android phone and one iPhone**, physical, the ones the author owns. Model, OS version, RAM and chip are read from the phone with `adb shell getprop` and `xcrun devicectl` and committed to `DEVICES.md` **before the first measured run**.
- If the Android phone is a flagship, the results say so. A cheaper phone is where differences show; the page names that as a limit rather than generalizing.
- Simulators and emulators are used for feature and stress checks (sections 4 and 5), never for section 6 (performance), and every result says which it came from.

## 3. Same conditions for all three apps

- Release builds, installed fresh, launched once and closed before measuring.
- The same card design in all three: a full-bleed photo, a name, a subtitle, two tags. The same four images (`shared/images`), decoded at view size. A "plain" variant (solid color, two texts) and a "heavy" variant (10 rows of nested views and a shadow).
- 50 cards. Deck fills the screen width minus 16 pt each side, 70% of the height.
- **Default settings of each library**, except what is needed for the same behavior: stack of 3 visible cards, overlay labels LIKE and NOPE, the deck's own callbacks logged to a counter (no `console.log`). Each library's settings are in `apps/*/src/config.ts`. If a maintainer or user shows a better setup for a library, it is added as a second configuration and both are reported.
- Phone settings, the same for every run: battery above 50% and not charging, Low Power Mode / Battery Saver off, airplane mode on, brightness 50%, Android animator scale 1×, no other apps running, phone at room temperature (5 minutes idle between apps).

## 4. Feature checks

Each feature row in the matrix is one Maestro flow in `flows/`, the same file for all three apps (the apps use the same screen names and test IDs).

- **Yes:** the flow passes 3 times in a row on both platforms.
- **Partial:** it passes with a documented difference, or on one platform only.
- **No:** the library has no way to do it (source reference), or the flow fails 3 times. A failure is recorded with its recording and the step that failed.
- A gesture Maestro cannot produce on a platform (for example a flick on iOS) is checked by hand with the simulator's input tool, and the result says "checked by hand".

## 5. Stress checks

| Check | How | Result recorded |
|---|---|---|
| Three quick button presses | Three taps 50 ms apart, then wait 2 s | Cards swiped, callbacks fired, any card lost or counted twice |
| Drag during a fly-out | Swipe, then start a drag 100 ms later | Did the second card move with the finger |
| `cards` change during a fly-out | Prepend a card 100 ms after a swipe | Top card after it settles, callbacks |
| 5,000 cards | Open a 5,000-card deck | Time to first card, native views mounted (view hierarchy dump) |
| JavaScript blocked | A busy loop of 200 ms on the JavaScript thread, started during a drag and again during a fly-out | Did the card keep moving (screen recording at 60 fps, frame by frame) |
| 500 swipes | Scripted swipes, release build | Memory at 0, 100 and 500 (`dumpsys meminfo` total PSS; iOS `vmmap` physical footprint) |
| Android animator scale | Scale 0 and 5×, 20 swipes each | Any stuck, lost or doubled card |

## 6. Performance (physical phones only)

- **Scripted input:** 20 drags (400 pt over 600 ms, then release past the threshold) and 20 flicks (120 pt over 80 ms), the same coordinates for every app. Android: `adb shell input swipe` driven by `scripts/`. iOS: a Maestro flow (iOS has no shell input).
- **Measured outside all three frameworks:**
  - Android: `dumpsys gfxinfo <package> framestats` and a Perfetto trace. Reported: frame time p50, p90, p99 and the share of frames over 16.7 ms.
  - iOS: Instruments, Animation Hitches template. Reported: hitch time ratio and hitch count.
  - CPU: Perfetto (Android), Instruments Time Profiler (iOS), averaged over the drags.
  - Time to first card: from process start to the first frame with the card drawn, from the screen recording.
- **5 runs per app per phone,** each from a fresh launch, in rotating order (A B C, B C A, C A B, ...). Reported: median and min to max. All raw files in `results/<date>/<device>/`.
- Each card weight (plain, photo, heavy) is a separate set of runs.

## 7. How results are read

- **"Better" in a performance cell** only when the ranges of the two apps (min to max over 5 runs) do not overlap. Otherwise the cell says "no clear difference".
- A cell never combines platforms. A result on one phone is reported as that phone's result.
- Frame numbers between React Native apps and the NitroUI app compare the whole stack (framework, renderer and library). Every such cell says so.
- No overall score, no ranking, no "winner".
- Where the author's library is worse, the matrix says so in the same words it would use for the others.

## 8. What is published

`MATRIX.md` (generated from the results), every flow and script, the raw result files, this method with its amendments, and `CORRECTIONS.md`. Every cell links to the flow run, recording or file behind it.

## Amendments

### 1. 2026-12-10, before any recorded run: a "leave the deck screen" row, and "Finite 3" without a remount

**What changed.** A new feature row and flow, `f15-leave-screen` (open the deck, go back to Home, come back). The Deck screen gets a `Home` button. `Finite 3` now swaps the cards for the first three instead of remounting the deck with a new `key`.

**Why.** On the first trial run on the iOS simulator, react-native-deck-swiper 2.0.19 crashed the app as soon as the deck unmounted: its `componentWillUnmount` calls `InteractionManager.runAfterInteractions`, and React Native 0.88 (the version Expo SDK 58 ships) removed `InteractionManager`. With the old `Finite 3`, that crash hid the result of the deck-finished check. Unmounting is now tested in its own row, and every other row avoids it, so one failure is not counted twice.

**Effect on earlier results.** None recorded: the trial run is kept in `results/2026-12-10/` as a trial and is not used in the matrix.

### 2. 2026-12-10: trial runs, and two harness fixes

**Trial runs.** Runs made while the apps are still being fixed are trials, kept in `results/` under `trial-*`, and not used in the matrix. Once the three apps pass their own sanity checks, they are frozen with the tag `apps-v1`; only runs of that tag count.

**Harness fixes found by trial runs** (each a bug in the comparison's code, not in a library):

- `f14-scroll` scrolled with a 400 ms fling, so how far the page moved depended on momentum, and the horizontal swipe that follows could miss the deck. It now scrolls with a slow 1.5 s drag.
- The react-native-deck-swiper adapter's `keyExtractor` now tolerates `undefined`, because of a library bug found in a trial (see the audit). Without that, the bug failed the deck-finished row, which is about something else.

### 3. 2026-12-10: the deck-finished row starts from a fresh 3-card deck

**What changed.** `Finite 3` (swap the cards of a mounted 50-card deck for 3) is gone. Home gets a `Deck 3` button that opens the Deck screen with 3 cards from the start, and `f10-finished` uses it. `f07-jump` loses an `assertNotVisible` step that ran before the "Unsupported" note could render; the index check decides the row.

**Why.** Swapping the cards mixes "the deck finished" with "the cards changed", which `f13-prepend` already tests. In the rn-swiper-list trial the deck-finished callback did not fire after the swap, and the run could not say which of the two was the cause. A fresh deck tests one thing.

### 4. 2026-12-10: harness errors are not results; one flow run at a time

**What changed.** Each run is now marked P (passed), F (a step of the flow failed) or E (Maestro itself failed: its driver did not start or install, the device was lost, or the run was cut off). An E is a harness error: the flow is rerun, and an E never counts as a "No". Flow runs go one at a time across all devices (`scripts/queue.sh`); builds may still run alongside.

**Why.** In trials, running flows on the iOS simulator and the Android emulator at the same time, while apps were building, gave driver start time-outs, a failed driver install on the emulator and cut-off runs. Under the old rule those would have been counted as F. Two Expo builds also left an "Open in …?" system prompt on the simulator (from `expo run:ios` opening the app by deep link), which blocked every flow of the next app. Expo builds are now installed with `xcrun simctl install` and the prompt is checked for before a run.

### 5. 2026-12-10: `apps-v1` tagged after the first recorded run, not before

Amendment 2 says the apps are tagged `apps-v1` before the runs that count. The tag was placed after the 2026-12-10 serial run instead. The run still counts, for this reason: the builds it used were made from app source at commit e68bd65, and `apps/`, `shared/` and `vendor/` have not changed since (`git log -- apps shared vendor`). `apps-v1` points at a commit whose app source is identical. The build hashes are in `results/2026-12-10/BUILDS.md`. Later runs must use builds with those hashes, or a new tag with its own amendment.


### 6. 2026-12-11: no physical phones in this edition

The owner decided to publish without the physical-phone runs. What changes:

- **Section 6 (performance) is not measured.** Section 2 allows performance numbers only from physical phones, so this edition publishes no frame times, hitches, CPU or time-to-first-card from a recording. Section D of the matrix says "not measured" in every cell. Rows are not removed.
- **Section 5 (stress) runs on the iOS simulator and the Android emulator**, as section 2 already allows. Every stress cell says which. "JavaScript blocked" is not measured: it needs a 60 fps screen recording, and simulator and emulator recordings drop frames on their own, so they cannot show whether the card kept moving.
- **The flick on iOS (f11) is not checked**, by hand or otherwise. The iOS cells for f11 say "not checked".
- **`DEVICES.md`** lists the simulator and the emulator instead of phones.
- **Timings from the simulator and the emulator** (5,000 cards, first card) are reported only as "indicative, not a performance result", with 3 runs each.

A later edition with physical phones gets its own amendment and replaces these cells; the old ones go into `CORRECTIONS.md`.

### 7. 2026-12-11: a "three drags in a row" row (f16)

None of flows f01 to f15 makes more than one drag swipe on the same deck. The Android stress run showed that rn-swiper-list commits only the first one there, so the row was missing, not just the result. `flows/f16-three-drags.yaml` was added after the result was seen; this is said here because a row added after a result is weaker evidence than a row fixed in advance. It runs like every feature flow: 3 runs per app per platform, Yes means 3 passes in a row. The apps are unchanged (`apps-v1`).

### 8. 2026-12-11: three changes after the internal review

- **Cards mounted for 5,000 items** is read from the source only. Section 5 says to count them from a view-hierarchy dump, but the dumps (Maestro, uiautomator) list only visible views: every app showed 3 cards, including one that mounts all 5,000 with opacity 0. So the dumps cannot answer the question.
- **Evidence per cell.** Section 8 says every cell links to its evidence. Instead, each cell names it: a flow number (file in `flows/`, marks in `results/`), "source" (the library's file in `audit/`), or the section's results folder. A link per cell would repeat the same few links hundreds of times.
- **f11 on iOS** is "not checked" (amendment 6). The iOS result files of 2026-12-10 still say "by hand on iOS" from before that amendment; a note in each file says so.

### 9. 2026-12-11: history rewritten before publishing, to remove local paths

The Maestro logs held the author's local file paths (home folder and project folders). Before the repository was first published, every commit was rewritten to replace them with `<repo>`, `<DerivedData>`, `<android-sdk>` or `~`. Nothing else changed. `method-v1` kept its hash (no paths before it). Every later commit got a new hash; the app-source commit cited in amendment 5 and `BUILDS.md` is now `e68bd65` (was `f3774ed`). `scripts/run-flows.sh` now writes logs without these paths.

### 10. 2026-12-11: the published nitro-ui-card-swipe 0.1.0 is not the tested tarball

Section 1 says nitro-ui-card-swipe 0.1.0 is tested as a packed tarball until published. The tarball in `apps/nitro-card-swipe/vendor/` was packed from the package at commit `8ef1f76`. Before publishing, its author fixed the bug this comparison found (a `cards` or `cardIndex` change during a fly-out lost `onSwiped`), in commit [`4bf3d7d`](https://github.com/JaydeepAgravat/nitro-ui-card-swipe/commit/4bf3d7d). The published 0.1.0 equals `4bf3d7d` byte for byte (all 15 files). It differs from the tested tarball only in `src/Engine.ts` and `src/CardSwipe.tsx`.

Only the cells about that bug were checked again, with the same repro on the Android emulator (3 of 3 runs) and the package's own harness on the iOS simulator (35 of 35 tests). Every other cell in the column was measured on the tested tarball and was not rerun. The apps, their builds and `apps-v1` are unchanged. The cells that changed are in CORRECTIONS.md.
