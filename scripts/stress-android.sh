#!/bin/sh
# Stress checks on the Android emulator (METHODOLOGY 5, amendment 6), driven by adb so gaps between gestures are exact.
#   scripts/stress-android.sh [device id]   -> results/<date>/stress-android.md
# Recorded, not pass/fail: each check saves the readout text on screen (from a uiautomator dump).
# Coordinates are for a 1080x2424 screen (Pixel 10 emulator); the button rows were read from uiautomator dumps.
set -u
D=${1:-emulator-5554}
root=$(cd "$(dirname "$0")/.." && pwd)
out="$root/results/$(date +%Y-%m-%d)/stress-android.md"
mkdir -p "$(dirname "$out")"
a() { adb -s "$D" "$@"; }
sh_() { adb -s "$D" shell "$1"; }

# A right drag on the card: 35% to 95% of the width, from y 900 to 920, in 300 ms. The 20 px drift is on purpose:
# rn-swiper-list never commits a drag with exactly zero vertical movement (audit), and a finger always drifts a little.
DRAG="input swipe 378 900 1026 920 300"

coords() {
  case $1 in
    com.cardswipecompare.nitro) DECK="540 1136"; BIG="540 1492"; RIGHT="221 1819"; PREPEND="214 1906" ;;
    *) DECK="539 1089"; BIG="539 1466"; RIGHT="211 1836"; PREPEND="205 1930" ;;
  esac
}

launch() { # package, home button coords
  a shell am force-stop "$1"; a shell pm clear "$1" >/dev/null
  a shell monkey -p "$1" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
  sleep 5; sh_ "input tap $2"; sleep 3
}

readout() {
  a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1
  # Only text from the app under test: after a crash another app can be in front.
  a shell cat /sdcard/u.xml | grep -oE "text=\"(Index|Last|Swiped|First card)[^\"]*\"[^>]*package=\"$P\"" | sed -E 's/text="([^"]*)".*/\1/' | tr '\n' ';'
}

alive() { [ -n "$(a shell pidof "$1")" ] && echo "" || echo " (app not running)"; }
pss() { a shell dumpsys meminfo "$1" | grep -E "TOTAL PSS|^ *TOTAL " | head -1 | awk '{for(i=1;i<=NF;i++) if($i ~ /^[0-9]+$/){print $i; exit}}'; }

{
echo "# Stress checks, Android emulator ($(date '+%Y-%m-%d %H:%M'))"
echo
echo "Pixel 10 emulator, Android 17, release builds of \`apps-v1\` (\`results/2026-12-10/BUILDS.md\`). Emulator results, not phone results. Script: \`scripts/stress-android.sh\`."
echo
} > "$out"

for P in com.cardswipecompare.deckswiper com.cardswipecompare.swiperlist com.cardswipecompare.nitro; do
  coords $P
  echo "== $P"
  echo "## $P" >> "$out"; echo >> "$out"

  # Drag during a fly-out: a second drag starts 100 ms after the first one is released.
  launch $P "$DECK"
  sh_ "$DRAG; sleep 0.1; input swipe 378 900 1026 920 300"
  sleep 3
  echo "- **Drag during a fly-out** (2nd drag 100 ms after the 1st release): $(readout)" >> "$out"

  # cards change during a fly-out: Prepend 100 ms after Right, then one more Right.
  launch $P "$DECK"
  sh_ "input tap $RIGHT; sleep 0.1; input tap $PREPEND"
  sleep 2; r1=$(readout)
  sh_ "input tap $RIGHT"; sleep 2; r2=$(readout)
  echo "- **Prepend 100 ms after Right:** after it settles: $r1 after one more Right: $r2" >> "$out"

  # 5,000 cards, 3 runs: time to first card (indicative) and card names visible to uiautomator.
  for run in 1 2 3; do
    launch $P "$BIG"
    i=0; r=""
    while [ $i -lt 60 ]; do r=$(readout); case $r in *"ms;"*) break ;; esac; sleep 1; i=$((i+1)); done
    a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1
    n=$(a shell cat /sdcard/u.xml | grep -oE 'text="Card [0-9]+"' | sort -u | wc -l | tr -d ' ')
    echo "- **5,000 cards, run $run:**$(alive $P) $r distinct card names in the view tree: $n" >> "$out"
  done

  # 500 drags on the 5,000-card deck, 0.6 s apart: total PSS (KB) at 0, 100 and 500.
  launch $P "$BIG"
  sleep 5; m0=$(pss $P)
  sh_ "for i in \$(seq 100); do $DRAG; sleep 0.6; done"; sleep 2; m1=$(pss $P)
  sh_ "for i in \$(seq 400); do $DRAG; sleep 0.6; done"; sleep 2; m5=$(pss $P)
  echo "- **Memory, 500 drags**$(alive $P) (total PSS, KB): at 0: $m0, at 100: $m1, at 500: $m5" >> "$out"

  # Animator scale 0 and 5x, 20 drags each on the 50-card deck, 2.5 s apart.
  for s in 0 5; do
    for k in animator_duration_scale transition_animation_scale window_animation_scale; do a shell settings put global $k $s; done
    launch $P "$DECK"
    sh_ "for i in \$(seq 20); do $DRAG; sleep 2.5; done"; sleep 3
    echo "- **Animator scale ${s}x, 20 drags:** $(readout)" >> "$out"
  done
  for k in animator_duration_scale transition_animation_scale window_animation_scale; do a shell settings delete global $k >/dev/null; done
  echo >> "$out"
done
cat "$out"
