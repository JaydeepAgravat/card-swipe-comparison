# rn-swiper-list on android (2026-12-10 14:13)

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
| f11-flick | FFF | No |
| f12-tap | PPP | Yes |
| f13-prepend | FFF | No |
| f14-scroll | PPP | Yes |
| f15-leave-screen | PPP | Yes |

- s01-triple: Index: 3;Last: right p2;Swiped: 3  Aborted: n/a  All: 0  Tap: 0;
- s02-big-deck: First card: 49 ms;

**Note added 2026-12-11:** the s02-big-deck line above is not this app. rn-swiper-list crashed (OutOfMemoryError) on the 5,000-card deck, and the runner read the screen of the app behind it (react-native-deck-swiper, its last test). See `audit/rn-swiper-list.md` and `results/2026-12-11/stress-android.md`.
