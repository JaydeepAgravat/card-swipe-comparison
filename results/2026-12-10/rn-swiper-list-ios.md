# rn-swiper-list on ios (2026-12-10 13:58)

| Flow | Runs | Result |
|---|---|---|
| f01-drag-right | PPP | Yes |
| f02-drag-left | PPP | Yes |
| f03-drag-top | PPP | Yes |
| f04-drag-bottom | PPP | Yes |
| f05-buttons | PPP | Yes |
| f06-undo | PPP | Yes |
| f07-jump | FFF | No |
| f08-disabled | PPP | Yes |
| f09-abort | FFF | No |
| f10-finished | FFF | No |
| f11-flick | 0 | by hand on iOS |
| f12-tap | PPP | Yes |
| f13-prepend | FFF | No |
| f14-scroll | FFF | No |
| f15-leave-screen | PPP | Yes |

- s01-triple: Index: 3;Last: right p2;Swiped: 3  Aborted: n/a  All: 0  Tap: 0;
- s02-big-deck: First card: 13198 ms;

**Note added 2026-12-11:** f11 was not checked by hand after all (METHODOLOGY, amendment 6); the f11 iOS cells say "not checked".

**Note added 2026-12-11:** s02-big-deck was measured again on 2026-12-11, 3 runs: 9,738 to 9,905 ms (`results/2026-12-11/stress-ios.md`). The matrix uses those runs; this single run is kept as recorded.
