#!/bin/sh
# Runs every flow against one installed app and writes results/<date>/<app>-<platform>.md.
#   scripts/run-flows.sh <app> <ios|android> [device id]
# Feature flows (f*) must pass 3 times in a row (METHODOLOGY 4). Stress flows (s*) run once; the readout
# text on screen after each is saved as the result.
set -u
app=$1; platform=$2; device=${3:-}
case $app in
  rn-deck-swiper) id=com.cardswipecompare.deckswiper ;;
  rn-swiper-list) id=com.cardswipecompare.swiperlist ;;
  nitro-card-swipe) id=com.cardswipecompare.nitro ;;
  *) echo "unknown app $app"; exit 1 ;;
esac
root=$(cd "$(dirname "$0")/.." && pwd)
out="$root/results/$(date +%Y-%m-%d)/$app-$platform"
mkdir -p "$out"
dev=""; [ -n "$device" ] && dev="--device $device"
report="$out.md"
echo "# $app on $platform ($(date '+%Y-%m-%d %H:%M'))" > "$report"
echo "" >> "$report"
echo "| Flow | Runs | Result |" >> "$report"
echo "|---|---|---|" >> "$report"
for f in "$root"/flows/f*.yaml; do
  name=$(basename "$f" .yaml)
  if [ "$platform" = ios ] && [ "$name" = f11-flick ]; then echo "| $name | 0 | by hand on iOS |" >> "$report"; continue; fi
  runs=""; result=Yes
  for n in 1 2 3; do
    if maestro $dev test -e APP_ID=$id --debug-output "$out/$name-$n" "$f" > "$out/$name-$n.log" 2>&1; then runs="${runs}P"; rm -rf "$out/$name-$n"; else runs="${runs}F"; result=No; fi
  done
  echo "| $name | $runs | $result |" >> "$report"
done
echo "" >> "$report"
for f in "$root"/flows/s*.yaml; do
  name=$(basename "$f" .yaml)
  maestro $dev test -e APP_ID=$id --test-output-dir "$out/$name" "$f" > "$out/$name.log" 2>&1
  text=$(maestro $dev hierarchy 2>/dev/null | grep -oE '"(text|accessibilityText)" : "(Index|Last|Swiped|First card)[^"]*"' | sed -E 's/.*: "(.*)"/\1/' | sort -u | tr '\n' ';')
  echo "- $name: $text" >> "$report"
done
cat "$report"
