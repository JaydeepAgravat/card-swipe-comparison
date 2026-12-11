# Corrections

Every cell of `MATRIX.md` that changes after it is first published is listed here: the date, the old value, the new value, why, and who reported it. Old values are never deleted silently.

To report a mistake, open an issue with the cell, what you see instead, and how to reproduce it (library version, device, OS). Maintainers of the compared libraries are especially welcome: if a library has a better setup than the one used here, it is added as a second configuration and both are reported (METHODOLOGY, section 3).

| Date | Cell | Was | Now | Why | Reported by |
|---|---|---|---|---|---|
| 2026-12-11 | Section A "Most serious problem found here" and section C "Prepend 100 ms after a swipe from code (emu)", nitro-ui-card-swipe | Bug: `onSwiped` lost and undo history cleared | Unchanged for the tested 0.1.0 tarball; a note says the bug is fixed after testing | Fixed in the library source (local commit `4bf3d7d`, not yet public or released): cards in flight now land and fire `onSwiped` for the swiped card, and undo history follows cards by key (cleared on a `cardIndex` change). Checked with the same repro on the Android emulator, 3 of 3 runs, and 35 of 35 harness tests on the iOS simulator. The cells will be retested and updated when a release with the fix is published. | Found by this comparison |
