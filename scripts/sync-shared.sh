#!/bin/sh
# Copies the shared screens, cards and images into each app's src/shared (gitignored), so the two
# Expo apps bundle byte-identical screen code and all three apps use the same data and images.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
for app in rn-deck-swiper rn-swiper-list nitro-card-swipe; do
  dir="$root/apps/$app"
  [ -d "$dir" ] || continue
  rm -rf "$dir/src/shared" && mkdir -p "$dir/src/shared"
  if [ "$app" != nitro-card-swipe ]; then cp "$root"/shared/rn/*.ts* "$dir/src/shared/"; fi
  cp "$root/shared/cards.json" "$dir/src/shared/"
  cp -R "$root/shared/images" "$dir/src/shared/images"
done
