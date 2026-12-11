#!/bin/sh
# Runs every flow against one installed app and writes results/<date>/<app>-<platform>.md.
#   scripts/run-flows.sh <app> <ios|android> [device id]
# Feature flows (f*) must pass 3 times in a row (METHODOLOGY 4). P pass, F an assertion failed, E Maestro itself
# failed (driver start, device lost): E is a harness error and the flow is rerun, never counted. Stress flows (s*) run once; the readout
# text on screen after each is saved as the result.
set -u
# Driver start can be slow on a busy machine; a start failure is a harness error (E), not a result.
export MAESTRO_DRIVER_STARTUP_TIMEOUT=${MAESTRO_DRIVER_STARTUP_TIMEOUT:-180000}
app=$1; platform=$2; device=${3:-}
case $app in
  rn-deck-swiper) id=com.cardswipecompare.deckswiper ;;
  rn-swiper-list) id=com.cardswipecompare.swiperlist ;;
  nitro-card-swipe) id=com.cardswipecompare.nitro ;;
  *) echo "unknown app $app"; exit 1 ;;
esac
root=$(cd "$(dirname "$0")/.." && pwd)
# Logs are published: replace local paths (repo, home folder) before they are kept.
clean_log() { sed -i '' -e "s#$root#<repo>#g" -e "s#$HOME#~#g" "$1"; }
out="$root/results/$(date +%Y-%m-%d)/$app-$platform"
mkdir -p "$out"
dev=""; [ -n "$device" ] && dev="--device $device"
report="$out.md"
echo "# $app on $platform ($(date '+%Y-%m-%d %H:%M'))" > "$report"
echo "" >> "$report"
echo "| Flow | Runs | Result |" >> "$report"
echo "|---|---|---|" >> "$report"
[ "$platform" = ios ] && maestro $dev test -e APP_ID=$id "$root/flows/_dismiss-ios-prompt.yaml" > /dev/null 2>&1
for f in "$root"/flows/f*.yaml; do
  name=$(basename "$f" .yaml)
  if [ "$platform" = ios ] && [ "$name" = f11-flick ]; then echo "| $name | 0 | by hand on iOS |" >> "$report"; continue; fi
  runs=""
  for n in 1 2 3; do
    if maestro $dev test -e APP_ID=$id --debug-output "$out/$name-$n" "$f" > "$out/$name-$n.log" 2>&1; then runs="${runs}P"; rm -rf "$out/$name-$n"
    elif grep -q "FAILED" "$out/$name-$n.log"; then runs="${runs}F"
    else runs="${runs}E"; fi
    [ -f "$out/$name-$n.log" ] && clean_log "$out/$name-$n.log"
  done
  case $runs in PPP) result=Yes ;; *E*) result="harness error, rerun" ;; *) result=No ;; esac
  echo "| $name | $runs | $result |" >> "$report"
done
echo "" >> "$report"
for f in "$root"/flows/s*.yaml; do
  name=$(basename "$f" .yaml)
  maestro $dev test -e APP_ID=$id --test-output-dir "$out/$name" "$f" > "$out/$name.log" 2>&1
  clean_log "$out/$name.log"
  text=$(maestro $dev hierarchy 2>/dev/null | grep -oE '"(text|accessibilityText)" : "(Index|Last|Swiped|First card)[^"]*"' | sed -E 's/.*: "(.*)"/\1/' | sort -u | tr '\n' ';')
  echo "- $name: $text" >> "$report"
done
cat "$report"
