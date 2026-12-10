#!/bin/sh
# Runs flow sets one after another (never two Maestro sessions at once): queue.sh app:platform:device ...
root=$(cd "$(dirname "$0")/.." && pwd)
for job in "$@"; do
  app=${job%%:*}; rest=${job#*:}; platform=${rest%%:*}; device=${rest#*:}
  "$root/scripts/run-flows.sh" "$app" "$platform" "$device" > /dev/null 2>&1
  echo "== $app $platform"; sed -n '5,40p' "$root/results/$(date +%Y-%m-%d)/$app-$platform.md"
done
