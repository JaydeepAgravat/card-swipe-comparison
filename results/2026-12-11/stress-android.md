# Stress checks, Android emulator (2026-12-11 13:08)

Pixel 10 emulator, Android 17, release builds of `apps-v1` (`results/2026-12-10/BUILDS.md`). Emulator results, not phone results. Script: `scripts/stress-android.sh`.

## com.cardswipecompare.deckswiper

- **Drag during a fly-out** (2nd drag 100 ms after the 1st release): Index: 1;Last: right p0;Swiped: 1  Aborted: 0  All: 0  Tap: 0;
- **Prepend 100 ms after Right:** after it settles: Index: 1;Last: right p0;Swiped: 1  Aborted: 0  All: 0  Tap: 0; after one more Right: Index: 2;Last: right p0;Swiped: 2  Aborted: 0  All: 0  Tap: 0;
- **5,000 cards, run 1:** First card: 52 ms; distinct card names in the view tree: 3
- **5,000 cards, run 2:** First card: 54 ms; distinct card names in the view tree: 3
- **5,000 cards, run 3:** First card: 53 ms; distinct card names in the view tree: 3
- **Memory, 500 drags** (total PSS, KB): at 0: 74456, at 100: 140520, at 500: 169155
- **Animator scale 0x, 20 drags:** Index: 20;Last: right p19;Swiped: 20  Aborted: 0  All: 0  Tap: 0;
- **Animator scale 5x, 20 drags:** Index: 20;Last: right p19;Swiped: 20  Aborted: 0  All: 0  Tap: 0;

## com.cardswipecompare.swiperlist

- **Drag during a fly-out** (2nd drag 100 ms after the 1st release): Index: 1;Last: right p0;Swiped: 1  Aborted: n/a  All: 0  Tap: 0;
- **Prepend 100 ms after Right:** after it settles: Index: 1;Last: right p0;Swiped: 1  Aborted: n/a  All: 0  Tap: 0; after one more Right: Index: 2;Last: right p0;Swiped: 2  Aborted: n/a  All: 0  Tap: 0;
- **5,000 cards, run 1:** (app not running)  distinct card names in the view tree: 3
- **5,000 cards, run 2:** (app not running)  distinct card names in the view tree: 3
- **5,000 cards, run 3:** (app not running)  distinct card names in the view tree: 3
- **Memory, 500 drags** (app not running) (total PSS, KB): at 0: , at 100: , at 500: 
- **Animator scale 0x, 20 drags:** Index: 1;Last: right p0;Swiped: 1  Aborted: n/a  All: 0  Tap: 0;
- **Animator scale 5x, 20 drags:** Index: 1;Last: right p0;Swiped: 1  Aborted: n/a  All: 0  Tap: 0;

## com.cardswipecompare.nitro

- **Drag during a fly-out** (2nd drag 100 ms after the 1st release): Index: 2;Last: right p1;Swiped: 2  Aborted: 0  All: 0  Tap: 0;
- **Prepend 100 ms after Right:** after it settles: Index: 2;Last: none;Swiped: 0  Aborted: 0  All: 0  Tap: 0; after one more Right: Index: 3;Last: right p1;Swiped: 1  Aborted: 0  All: 0  Tap: 0;
- **5,000 cards, run 1:** First card: 28 ms; distinct card names in the view tree: 3
- **5,000 cards, run 2:** First card: 121 ms; distinct card names in the view tree: 3
- **5,000 cards, run 3:** First card: 83 ms; distinct card names in the view tree: 3
- **Memory, 500 drags** (total PSS, KB): at 0: 75303, at 100: 132408, at 500: 139685
- **Animator scale 0x, 20 drags:** Index: 20;Last: right p19;Swiped: 20  Aborted: 0  All: 0  Tap: 0;
- **Animator scale 5x, 20 drags:** Index: 20;Last: right p19;Swiped: 20  Aborted: 0  All: 0  Tap: 0;

